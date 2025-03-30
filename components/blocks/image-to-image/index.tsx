"use client";

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Upload, Settings } from 'lucide-react'
import { useState, useCallback, useEffect, useContext } from 'react'
import { useDropzone } from 'react-dropzone'
import { FaSpinner, FaExternalLinkAlt } from 'react-icons/fa'
import { DownloadDropdownMenu } from "@/components/ui/DownloadDropdownMenu";
import LazyImage from "@/components/blocks/images/lazy_image";
import { ImageResponse } from "@/types/blocks/image";
import { useRouter } from 'next/navigation';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useAppContext } from "@/contexts/app";
import Turnstile from 'react-turnstile';
// import { getUserInfo } from "@/services/user";
// import { getUserCredits } from "@/services/credit";

const acceptedFileTypes = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
}

const convertToWebP = (file: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(blob => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas to Blob conversion failed'));
        }, 'image/webp');
      } else {
        reject(new Error('Failed to get canvas context'));
      }
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

export default function ImageToImageClient() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImage, setGeneratedImage] = useState<ImageResponse | null>(null)
  const [showProButton, setShowProButton] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [promptStrength, setPromptStrength] = useState(0.8)
  const [timer, setTimer] = useState(0);
  const router = useRouter();
  const { user, setShowSignModal } = useAppContext();
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  // const user = await getUserInfo();
  // const userCredits = user?.uuid ? await getUserCredits(user.uuid) : {is_pro: false};
  const isMember = user?.is_pro ?? false;

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    setUploadedImage(file)
    const reader = new FileReader()
    reader.onload = () => {
      setPreviewImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    multiple: false,
  })

  const generateImage = async () => {
    if (!uploadedImage || !turnstileToken) return

    setIsGenerating(true)
    setGeneratedImage(null)
    try {
      const webpBlob = await convertToWebP(uploadedImage)
      // Get image dimensions
      const img = new window.Image();
      const imgDimensions = await new Promise<{width: number, height: number}>((resolve, reject) => {
        img.onload = () => resolve({ width: img.width, height: img.height });
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = URL.createObjectURL(webpBlob);
      });

      const reader = new FileReader()
      reader.onload = async () => {
        const base64Image = reader.result as string
        const response = await fetch('/api/image-to-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            image: {
              url: base64Image,
              width: imgDimensions.width,
              height: imgDimensions.height
            },
            prompt: prompt,
            prompt_strength: promptStrength,
            cf_turnstile_token: turnstileToken
          }),
        })
        if (response.status === 401) {
          setShowSignModal(true);
          return
        }
        if (response.status === 402) {
          router.push('/#pricing')
          return
        }
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        if (data?.code !== 0) {
          const error = data?.message || 'Failed to generate image. Please try again.'
          if (error === "insufficient credits") {
            router.push('/#pricing')
          } else if (error === "no auth") {
            setShowSignModal(true);
          } else {
            alert(error)
          }
          return
        }
        if (data?.data) {
          setGeneratedImage({
            image_url: data.data,
            image_width: imgDimensions.width,
            image_height: imgDimensions.height
          })
          setIsGenerating(false)
        }
      }
      reader.readAsDataURL(webpBlob)
    } catch (error) {
      console.error('Error generating image:', error)
      resetState()
      alert('Failed to generate image. Please try again.')
    }
  }

  const pollTaskStatus = async (taskId: string) => {
    try {
      const response = await fetch(`/api/task-status/${taskId}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()

      if (data?.status === 'SUCCESS' && data.result) {
        setGeneratedImage(data.result)
        setIsGenerating(false)
      } else if (data?.status === 'FAILURE') {
        throw new Error('Task failed')
      } else {
        setTimeout(() => pollTaskStatus(taskId), 3000)
      }
    } catch (error) {
      console.error('Error polling task status:', error)
      resetState()
      alert('Failed to generate image. Please try again.')
    }
  }

  const resetState = () => {
    setIsGenerating(false)
    setGeneratedImage(null)
    setShowProButton(false)
  }

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isGenerating && !isMember) {
      timer = setTimeout(() => {
        setShowProButton(true)
      }, 5000)
    } else {
      setShowProButton(false)
    }
    return () => clearTimeout(timer)
  }, [isGenerating, isMember])

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isGenerating) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer + 1);
      }, 1000);
    }
    return () => {
      clearInterval(interval);
    };
  }, [isGenerating]);

  const handleProButtonClick = () => {
    window.open("/#pricing")
  }

  return (
    <div className="flex flex-col items-center" id="image-to-image">
      <div className="flex flex-col md:flex-row gap-8 mb-8 w-full max-w-[80vw]">
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed border-green-500 rounded-lg p-8 text-center cursor-pointer flex-1 flex flex-col items-center justify-center ${
            previewImage ? 'p-0' : ''
          }`}
          style={{ maxWidth: '100%', maxHeight: '600px' }}
        >
          <input {...getInputProps()} />
          {previewImage ? (
            <div className="w-full h-full flex items-center justify-center">
              <Image 
                src={previewImage} 
                alt="Uploaded image" 
                width={500} 
                height={500} 
                className="max-w-full max-h-full w-auto h-auto object-contain" 
              />
            </div>
          ) : (
            <>
              <Button className="bg-green-500 hover:bg-green-600 text-white flex items-center px-6 py-3">
                <Upload className="mr-2" size={24} />
                Upload Image
              </Button>
              <p className="mt-4 text-sm text-gray-600">
                {isDragActive
                  ? "Drop the image here"
                  : "Drag and drop your image here, or click to select"}
              </p>
            </>
          )}
          {isDragActive && (
            <div className="absolute inset-0 bg-green-500 bg-opacity-50 flex items-center justify-center rounded-lg">
              <p className="text-white text-xl font-bold">Drop the image here</p>
            </div>
          )}
        </div>

        <div className="flex-1 flex items-center justify-center" style={{ maxWidth: '100%', maxHeight: '600px' }}>
          {isGenerating ? (
            <div className="w-full h-64 bg-gray-200 rounded-xl flex flex-col items-center justify-center">
              <FaSpinner className="animate-spin text-4xl text-green-500 mb-4" />
              {showProButton && !isMember && (
                <>
                  <p className="text-sm text-gray-600 mb-1">
                    Time elapsed: {timer} seconds
                  </p>
                  <p className="text-xs text-gray-500 mb-2">Free tier: <strong>1 minute+</strong></p>
                  <Button
                    onClick={handleProButtonClick}
                    className="bg-green-500 hover:bg-green-600 text-white mb-2 flex items-center"
                  >
                    Try Pro (10x Faster)
                    <FaExternalLinkAlt className="ml-2 h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          ) : generatedImage ? (
            <div className="w-full h-full flex flex-col">
              <div className="flex-grow flex items-center justify-center overflow-hidden mb-2">
                <LazyImage 
                  src={generatedImage.image_url} 
                  alt={"Generated image"}
                  width={500} 
                  height={500}
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                  priority
                />
              </div>
              <div className="flex justify-end items-center">
                <DownloadDropdownMenu
                    image={{
                      id: 'generated',
                      image_url: generatedImage.image_url,
                      image_width: generatedImage.image_width,
                      image_height: generatedImage.image_height,
                      model_name: 'image-to-image',
                      is_nsfw: false,
                      is_public: false,
                      flux_image_page_slug: '',
                      flux_image_page_prompt: '',
                      image_type: 'generated',
                      image_type_display: 'Generated',
                      title: 'Generated Image',
                      prompt: prompt || 'Generated Image',
                      description: prompt || 'Generated Image',
                      hearts: 0,
                      is_favorited: false,
                      metadata: {},
                      created_at: new Date().toISOString()
                    }}
                    variant="secondary"
                    iconOnly={false}
                    buttonText="Download"
                />
              </div>
            </div>
          ) : (
            <div className="w-full h-64 bg-gray-200 rounded-xl flex items-center justify-center text-gray-500">
              Generated image will appear here
            </div>
          )}
        </div>
      </div>

      <Collapsible
          open={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
          className="w-full max-w-[80vw] mb-4"
        >
        <CollapsibleContent className="space-y-4 mb-4">
          <div className="flex flex-col lg:flex-row lg:space-x-4">
            <div className="flex-grow lg:w-2/3">
              <Label htmlFor="prompt">Prompt</Label>
              <Input
                id="prompt"
                placeholder="Describe how the final image should look like"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
            <div className="lg:w-1/3 mt-4 lg:mt-0">
              <Label htmlFor="prompt-strength">
                Strength: {(promptStrength * 100).toFixed(0)}%
              </Label>
              <p className="text-sm text-gray-500 mb-2">
                How strongly the original image should be altered
              </p>
              <Slider
                id="prompt-strength"
                min={0}
                max={1}
                step={0.01}
                value={[promptStrength]}
                onValueChange={(value) => setPromptStrength(value[0])}
              />
            </div>
          </div>
        </CollapsibleContent>
        <div className="flex flex-col space-y-4 w-full">
          <div className="flex items-center w-full">
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="icon" className="mr-2">
                <Settings className="h-4 w-4" />
              </Button>
            </CollapsibleTrigger>
            <Button
              className="flex-grow bg-green-500 hover:bg-green-600 text-white"
              onClick={generateImage}
              disabled={!uploadedImage || !turnstileToken || isGenerating}
            >
              {isGenerating ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                "Generate Image from Image"
              )}
            </Button>
          </div>
          <Turnstile
            sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY!}
            onSuccess={(token) => setTurnstileToken(token)}
            onError={() => setTurnstileToken("")}
            onExpire={() => setTurnstileToken("")}
          />
        </div>
      </Collapsible>
    </div>
  )
}