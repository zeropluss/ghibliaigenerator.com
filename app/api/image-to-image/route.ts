import {
  CreditsAmount,
  CreditsTransType,
  decreaseCredits,
  getUserCredits,
} from "@/services/credit";
import { getUserUuid } from "@/services/user";
import { ImageService } from "@/services/image";
import { ImageToImageRequest } from "@/types/image";

export const runtime = "edge";

async function validateTurnstileToken(token: string) {
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      secret: process.env.TURNSTILE_SECRET_KEY,
      response: token,
    }),
  });

  const data = await res.json();
  return data.success;
}

const SystemPrompts = {
  "ghibli": "You are a master of Ghibli style animation. You will be given an image of a scene or character, and you will need to recreate it in the Ghibli style.",
  "disney": "You are a master of Disney style animation. You will be given an image of a scene or character, and you will need to recreate it in the Disney style.",
  "clay": "You are a master of Clay style animation. You will be given an image of a scene or character, and you will need to recreate it in the Clay style.",
  "gamecg": "You are a master of Game CG style animation. You will be given an image of a scene or character, and you will need to recreate it in the Game CG style.",
}

const EditPrompts = {
  "ghibli": "Transform this image into Ghibli animation style, maintaining its core elements while adding the characteristic soft, hand-drawn aesthetic.",
  "disney": "Transform this image into Disney animation style, emphasizing fluid movement and classic Disney visual characteristics.",
  "clay": "Transform this image into Clay animation style, adding texture and dimensionality typical of clay stop-motion.",
  "gamecg": "Transform this image into Game CG style, adding the polished, high-detail rendering typical of modern video game cinematics."
}

export async function POST(req: Request) {
  console.log('[SSE] Starting request handling')
  
  // Create stream and get reader/writer before any async operations
  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  // Create and return response immediately to send headers
  const response = new Response(stream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });

  // Return response immediately to send headers
  const returnPromise = response;

  // Process in background
  (async () => {
    // Start heartbeat
    console.log('[SSE] Setting up heartbeat')
    const heartbeat = setInterval(async () => {
      try {
        console.log('[SSE] Sending heartbeat')
        await writer.write(encoder.encode('data: \n\n'));
      } catch (e) {
        console.error('[SSE] Error sending heartbeat:', e)
      }
    }, 10000);

    try {
      console.log('[SSE] Parsing request body')
      const data: ImageToImageRequest = await req.json();
      console.log('[SSE] Request body parsed:', { styleId: data.image?.styleId })
      
      const user_uuid = await getUserUuid();
      console.log('[SSE] Got user_uuid:', !!user_uuid)
      if (!user_uuid) {
        clearInterval(heartbeat);
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "no auth" })}\n\n`));
        await writer.close();
        return;
      }

      const turnstileToken = data.cf_turnstile_token;
      console.log('[SSE] Validating turnstile token')
      if (!turnstileToken) {
        clearInterval(heartbeat);
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "missing turnstile token" })}\n\n`));
        await writer.close();
        return;
      }

      const isValid = await validateTurnstileToken(turnstileToken);
      console.log('[SSE] Turnstile validation result:', isValid)
      if (!isValid) {
        clearInterval(heartbeat);
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "invalid turnstile token" })}\n\n`));
        await writer.close();
        return;
      }

      const imageData = data.image;
      console.log('[SSE] Validating image data:', {
        hasUrl: !!imageData?.url,
        width: imageData?.width,
        height: imageData?.height
      })
      if (!imageData || !imageData.url || !imageData.width || !imageData.height) {
        clearInterval(heartbeat);
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "missing image data or dimensions" })}\n\n`));
        await writer.close();
        return;
      }

      const maxSize = 1024;
      console.log('[SSE] Checking credits')
      const credits = await getUserCredits(user_uuid);
      console.log('[SSE] User credits:', credits)
      if (credits.left_credits < CreditsAmount.ImageToImageCost) {
        clearInterval(heartbeat);
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "insufficient credits" })}\n\n`));
        await writer.close();
        return;
      }

      const findNearestMultipleOf64 = (num: number): number => {
        const min = 128;
        const max = 2048;
        const base = 64;
        
        const rounded = Math.round(num / base) * base;
        return Math.max(min, Math.min(max, rounded));
      };

      const aspectRatio = imageData.width / imageData.height;
      let newWidth, newHeight;
      
      if (imageData.width > imageData.height) {
        newWidth = findNearestMultipleOf64(maxSize);
        newHeight = findNearestMultipleOf64(Math.round(maxSize / aspectRatio));
      } else {
        newHeight = findNearestMultipleOf64(maxSize);
        newWidth = findNearestMultipleOf64(Math.round(maxSize * aspectRatio));
      }
      console.log('[SSE] Calculated dimensions:', { newWidth, newHeight })

      const imageService = new ImageService();
      let newImage: string = "";

      if (imageData.styleId) {
        console.log('[SSE] Starting OpenAI generation for style:', imageData.styleId)
        let systemPrompt = SystemPrompts[imageData.styleId as keyof typeof SystemPrompts];
        if (!systemPrompt) {
          systemPrompt = SystemPrompts.ghibli;
        }
        try {
          await writer.write(encoder.encode(`data: ${JSON.stringify({ progress: "Scratching image..." })}\n\n`));
          console.log('[SSE] Calling OpenAI API')
          newImage = await imageService.openAIImageToImage(imageData.url, systemPrompt, newWidth, newHeight);
          console.log('[SSE] OpenAI generation completed')
        } catch (e) {
          console.error('[SSE] OpenAI generation failed:', e)
        }
      } 

      if (newImage.length === 0) {
        console.log('[SSE] Starting FluxDev generation')
        const editPrompt = EditPrompts[imageData.styleId as keyof typeof EditPrompts];
        await writer.write(encoder.encode(`data: ${JSON.stringify({ progress: "Painting image..." })}\n\n`));
        console.log('[SSE] Getting prompt from image data')
        const prompt = await imageService.getPromptFromImageData(imageData.url, editPrompt, data.prompt_strength);
        if (!prompt) {
          console.log('[SSE] Failed to get prompt')
          clearInterval(heartbeat);
          await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "failed to get prompt" })}\n\n`));
          await writer.close();
          return;
        }

        await writer.write(encoder.encode(`data: ${JSON.stringify({ progress: "Enhancing image..." })}\n\n`));
        console.log('[SSE] Generating image with FluxDev')
        newImage = await imageService.generateFluxDevImage(prompt, newWidth, newHeight);
        console.log('[SSE] FluxDev generation completed')
      }

      console.log('[SSE] Decreasing credits')
      await decreaseCredits({
        user_uuid,
        trans_type: CreditsTransType.ImageToImage,
        credits: CreditsAmount.ImageToImageCost,
      });

      console.log('[SSE] Sending final result')
      clearInterval(heartbeat);
      await writer.write(encoder.encode(`data: ${JSON.stringify({ data: newImage })}\n\n`));
      await writer.close();
    } catch (e) {
      console.error('[SSE] Request failed:', e)
      clearInterval(heartbeat);
      await writer.write(encoder.encode(`data: ${JSON.stringify({ error: "failed to generate image" })}\n\n`));
      await writer.close();
    }
  })();

  return returnPromise;
}
