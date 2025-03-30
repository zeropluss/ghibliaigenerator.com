import axios from 'axios';
import OpenAI from 'openai';
import { zodResponseFormat } from "openai/helpers/zod";
import { z } from 'zod';
import { newStorage } from "@/lib/storage";

const RecreatePrompt = z.object({
  prompt: z.string().describe('Describe this image with key visual elements that could recreate it. If it\'s a portrait, first describe gender, ethnicity, hair color and skin tone. For any image, describe the main subject, composition, lighting, and notable details in a concise, natural sentence.')
});

const openai = new OpenAI();

interface RunwareResponse {
  data?: Array<{
    imageURL?: string;
  }>;
  errors?: any;
}

export class ImageService {
  private async uploadImageToS3(imageData: string | Buffer): Promise<string> {
    try {
      let buffer: Buffer;
      if (typeof imageData === 'string') {
        if (imageData.startsWith('http')) {
          const response = await axios.get(imageData, { responseType: 'arraybuffer' });
          buffer = Buffer.from(response.data);
        } else if (imageData.startsWith('data:image/')) {
          const formatMatch = imageData.match(/^data:image\/(\w+);base64,/);
          if (!formatMatch) {
            throw new Error('Invalid image data URL format');
          }
          const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
          buffer = Buffer.from(base64Data, 'base64');
        } else {
          throw new Error('Invalid image format. Must be a URL starting with "http" or a data URL starting with "data:image/"');
        }
      } else {
        buffer = imageData;
      }

      // Create a temporary URL using the storage service
      const storage = newStorage();
      const key = `tmp/${Date.now()}-${Math.random().toString(36).substring(7)}`;
      
      // Use the detected format or default to png
      const fileExt = typeof imageData === 'string' && imageData.match(/^data:image\/(\w+);base64,/)?.[1].toLowerCase() || 'png';

      console.log('Uploading to S3:', key);
      const uploaded = await storage.uploadFile({
        body: buffer,
        key,
        contentType: `image/${fileExt}`,
        disposition: 'inline',
      });
      
      if (!uploaded.url) {
        throw new Error('Failed to upload file');
      }
      console.log('Uploaded image to S3:', uploaded.url);

      return uploaded.url;
    } catch (error) {
      throw new Error(`Failed to upload image to S3: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async getPromptFromImageData(imageData: string | Buffer, editPrompt?: string, editPromptStrength: number = 0.5): Promise<string | null> {
    try {
      if (typeof imageData === 'string' && imageData.startsWith('https')) {
        return await this.getPromptFromImageUrl(imageData, editPrompt, editPromptStrength);
      }
      
      const imageUrl = await this.uploadImageToS3(imageData);
      return await this.getPromptFromImageUrl(imageUrl, editPrompt, editPromptStrength);
    } catch (error) {
      console.error('Failed to process image data:', error);
      return null;
    }
  }

  async getPromptFromImageUrl(imageUrl: string, editPrompt?: string, editPromptStrength: number = 0.5): Promise<string | null> {
    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        {
          role: 'system',
          content: "You are a master of image prompt generation. You will be given an image, and you will need to generate a prompt for a text-to-image model to recreate the image. Describe this image with key visual elements that could recreate it. If it\'s a portrait, first describe gender, ethnicity, hair color and skin tone. For any image, describe the main subject, composition, lighting, and notable details in a concise, natural sentence."
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: imageUrl, detail: 'auto' }
            }
          ]
        }
      ];

      if (editPrompt) {
        messages.push({
          role: 'user',
          content: `Edit the prompt with this instruction: ${editPrompt}. Apply the edit with a strength of ${editPromptStrength} (0-1 scale).`
        });
      }

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini-structured',
        messages,
        max_tokens: 1000,
        response_format: zodResponseFormat(RecreatePrompt, "prompt")
      });

      const result = RecreatePrompt.safeParse(JSON.parse(completion.choices[0].message.content || '{}'));
      
      if (result.success) {
        return result.data.prompt;
      } else {
        console.error('Failed to parse OpenAI response:', result.error);
        return null;
      }
    } catch (error) {
      console.error('An error occurred:', error);
      return null;
    }
  }

  private async downloadImage(imageUrl: string): Promise<Buffer> {
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    return Buffer.from(response.data);
  }

  async generateFluxDevImage(prompt: string, width: number, height: number): Promise<string> {
    const api_url = "https://api.runware.ai/v1";
    const headers = {
      "Content-Type": "application/json",
    };

    const payload = [
      { taskType: "authentication", apiKey: process.env.RUNWARE_TOKEN },
      {
        taskType: "imageInference",
        positivePrompt: prompt,
        model: "runware:101@1",
        width,
        height,
        numberResults: 1,
        outputFormat: "JPEG",
        steps: 28,
        CFGScale: 3.5,
        scheduler: "FlowMatchEulerDiscreteScheduler",
        strength: 0.8,
        seed: Math.floor(Math.random() * Number.MAX_SAFE_INTEGER),
        lora: [],
        taskUUID: crypto.randomUUID(),
      },
    ];

    try {
      const response = await axios.post<RunwareResponse>(api_url, payload, { headers });
      const responseData = response.data;

      if (responseData.errors) {
        throw new Error(`Runware API error: ${JSON.stringify(responseData.errors)}`);
      }

      if (responseData.data?.[0]?.imageURL) {
        const imageUrl = responseData.data[0].imageURL;
        const imageData = await this.downloadImage(imageUrl);
        // Convert buffer to base64 and add data URL prefix
        const base64Image = `data:image/jpeg;base64,${imageData.toString('base64')}`;        
        return base64Image;
      }

      throw new Error("Failed to generate image with system 1");
    } catch (error) {
      throw new Error(`Runware backend failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async openAIImageToImage(imageUrl: string, systemPrompt: string, width: number, height: number): Promise<string> {
    try {
      // If imageUrl is a base64 string or data URL, upload it to S3 first
      let finalImageUrl = imageUrl;
      if (!imageUrl.startsWith('https://')) {
        finalImageUrl = await this.uploadImageToS3(imageUrl);
      }

      const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
      let retries = 0;
      const maxRetries = 1;
      const retryDelay = 3000; // 3 seconds

      while (retries < maxRetries) {
        const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: finalImageUrl, detail: 'auto' }
              },
              {
                type: 'text',
                text: "target size or aspect ratio: " + width + "x" + height
              }
            ]
          }
        ];

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-image',
          messages,
        });
        console.log('completion:', completion);

        const content = completion.choices[0].message.content || '';
        const urlRegex = /(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/g;
        const matches = content.match(urlRegex);
        
        if (matches && matches.length > 0) {
          return matches[0];
        }

        retries++;
        if (retries < maxRetries) {
          console.log(`No matches found, retrying (${retries}/${maxRetries})...`);
          await delay(retryDelay);
        }
      }
      
      return "";
    } catch (error) {
      throw new Error(`Failed to process image: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
