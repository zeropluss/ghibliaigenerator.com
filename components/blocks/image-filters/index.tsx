"use client"

import { useState, useEffect } from "react"
import UploadSection from "./UploadSection"
import StyleSection from "./StyleSection"
import Preview from "./Preview"
import ImageDisplay from "./ImageDisplay"
import { toast } from "react-hot-toast"
import { X } from "lucide-react"
import { UserCredits } from "@/types/user"
import { useAppContext } from "@/contexts/app"

type StyleOption = {
  id: string
  name: string
  category?: string
  image: string
}

const sampleImages = [
  { id: "1", src: "/imgs/sample/s1.jpg", original: "/imgs/sample/b1.jpg", alt: "AI image generator transforms portrait into watercolor filter art" },
  { id: "2", src: "/imgs/sample/s2.jpg", original: "/imgs/sample/b2.jpg", alt: "Urban cityscape with AI image filter creating digital art effect" },
  { id: "3", src: "/imgs/sample/s3.jpg", original: "/imgs/sample/b3.jpg", alt: "AI generator converts landscape image into artistic filter painting" },
  { id: "4", src: "/imgs/sample/s4.jpg", original: "/imgs/sample/b4.jpg", alt: "Pet portrait enhanced with AI image generator filters" },
  { id: "5", src: "/imgs/sample/s5.jpg", original: "/imgs/sample/b5.jpg", alt: "Architecture transformed by AI image filter generator" },
]

const styleOptions: StyleOption[] = [
  { id: "ghibli", name: "Ghibli", category: "cartoon", image: "/imgs/style/ghibli.jpg" },
  // { id: "cartoon2", name: "Cartoon 2", image: "/imgs/style/cartoon2.jpg" },
  // { id: "anime2", name: "Anime 2", image: "/imgs/style/anime2.jpg" },
  { id: "disney", name: "Disney", category: "cartoon", image: "/imgs/style/disney.jpg" },
  { id: "clay", name: "Clay", image: "/imgs/style/clay.jpg" },
  { id: "gamecg", name: "Game CG", image: "/imgs/style/gamecg.jpg" },
  // { id: "cartoon3d", name: "Cartoon 3D", image: "/placeholder.svg?height=80&width=80" },
  // { id: "pixel", name: "Pixel", image: "/placeholder.svg?height=80&width=80" },
  // { id: "anime3", name: "Anime 3", image: "/placeholder.svg?height=80&width=80" },
  // { id: "90s", name: "90s", image: "/placeholder.svg?height=80&width=80" },
  // { id: "real2d", name: "Real 2D", image: "/placeholder.svg?height=80&width=80" },
  // { id: "80s", name: "80s", image: "/placeholder.svg?height=80&width=80" },
  // { id: "cinematic", name: "Cinematic", image: "/placeholder.svg?height=80&width=80" },
]

const tabs = [
  { id: "all", name: "All" },
  // { id: "sketch", name: "Sketch" },
  { id: "cartoon", name: "Cartoon" },
  // { id: "art", name: "Art" },
]

export default function ImageFilters() {
  const { user } = useAppContext()
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = useState<string | null>(null)
  const [selectedStyle, setSelectedStyle] = useState<string>(styleOptions[0].id)
  const [activeTab, setActiveTab] = useState("all")
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState<string>('')
  const [credits, setCredits] = useState<UserCredits | null>(null)

  // Filter style options based on active tab
  const filteredStyleOptions = activeTab === "all" 
    ? styleOptions 
    : styleOptions.filter(style => style.category === activeTab)

  const fetchCredits = async () => {
    try {
      const response = await fetch('/api/my-credits')
      if (!response.ok) {
        throw new Error('Failed to fetch credits')
      }
      const { code, data } = await response.json()
      if (code === 0 && data) {
        setCredits(data)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (error) {
      console.error('Error fetching credits:', error)
      toast.error('Failed to fetch credits')
    }
  }

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (uploadedImage && !!user) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [uploadedImage, !!user])

  useEffect(() => {
    if (uploadedImage) {
      fetchCredits()
    }
  }, [uploadedImage])

  const handleImageSelect = (imageUrl: string) => {
    setUploadedImage(imageUrl)
    setGeneratedImage(null)
  }

  const handleStyleSelect = (styleId: string) => {
    setSelectedStyle(styleId)
  }

  const handleGenerate = async (turnstileToken: string, styleId: string) => {
    if (uploadedImage && selectedStyle) {
      setIsGenerating(true)
      setProgress('Generating...')
      
      try {
        // Get image dimensions
        const img = new Image()
        const imgDimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
          img.onload = () => resolve({ width: img.width, height: img.height })
          img.onerror = () => reject(new Error('Failed to load image'))
          img.src = uploadedImage
        })

        const bodyData = {
          image: {
            url: uploadedImage.startsWith('/') ? `${process.env.NEXT_PUBLIC_WEB_URL}${uploadedImage}` : uploadedImage,
            styleId: styleId || selectedStyle,
            width: imgDimensions.width,
            height: imgDimensions.height
          },
          prompt: styleId || selectedStyle,
          prompt_strength: 0.8,
          cf_turnstile_token: turnstileToken
        }

        const response = await fetch('/api/image-to-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyData)
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const reader = response.body?.getReader()
        if (!reader) {
          throw new Error('Failed to get response reader')
        }

        const decoder = new TextDecoder()
        
        try {
          while (true) {
            const { value, done } = await reader.read()
            if (done) break
            
            const chunk = decoder.decode(value)
            const lines = chunk.split('\n')
            
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6).trim()
                if (!data) continue // heartbeat
                
                try {
                  const response = JSON.parse(data)
                  if (response.data) {
                    // Final result received
                    setGeneratedImage(response.data)
                    toast.success('Image generated successfully!')
                    await fetchCredits()
                    setIsGenerating(false)
                    setProgress('')
                    return
                  } else if (response.error) {
                    throw new Error(response.error)
                  } else if (response.progress) {
                    setProgress(response.progress)
                  }
                } catch (error) {
                  console.error('Error parsing SSE message:', error)
                  toast.error(error instanceof Error ? error.message : 'Failed to generate image')
                  setIsGenerating(false)
                  setProgress('')
                  return
                }
              }
            }
          }
        } finally {
          reader.releaseLock()
        }
      } catch (error) {
        console.error('Error generating image:', error)
        setGeneratedImage(null)
        toast.error(error instanceof Error ? error.message : 'Failed to generate image')
        setIsGenerating(false)
        setProgress('')
      }
    }
  }

  const resetUpload = () => {
    setUploadedImage(null)
    setGeneratedImage(null)
  }

  const handleReupload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result as string
          setUploadedImage(result)
          setGeneratedImage(null)
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  return (
    <div className={`flex flex-col md:flex-row w-full max-w-7xl mx-auto gap-6 p-6 bg-white rounded-2xl shadow-2xl ${uploadedImage ? 'h-[640px]' : ''} relative`}>
      {uploadedImage && (
        <button 
          onClick={resetUpload} 
          className="absolute top-4 right-4 text-gray-500 bg-gray-100 rounded-full p-2 hover:text-gray-700 z-10"
          aria-label="Reset upload"
        >
          <X className="w-5 h-5" />
        </button>
      )}
      {uploadedImage ? (
        <>
          <div className="order-1 md:order-1 flex-1 md:min-w-0">
              <ImageDisplay
              uploadedImage={uploadedImage}
              generatedImage={generatedImage}
              isGenerating={isGenerating}
              progress={progress}
              onReupload={handleReupload}
            />
          </div>

          <div className="order-2 md:order-2 md:w-[300px] shrink-0">
              <StyleSection
                styleOptions={filteredStyleOptions}
                tabs={tabs}
                selectedStyle={selectedStyle}
                activeTab={activeTab}
                onStyleSelect={handleStyleSelect}
                onTabChange={setActiveTab}
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                credits={credits}
              />
          </div>
        </>
      ) : (
        <>
          <div className="order-3 md:order-1 flex-1">
            <Preview />
          </div>
          <div className="order-2 md:order-2 flex-1 lg:min-h-[290px]">
            <UploadSection
              sampleImages={sampleImages}
              onImageSelect={handleImageSelect}
            />
          </div>
        </>
      )}

    </div>

  )
}

