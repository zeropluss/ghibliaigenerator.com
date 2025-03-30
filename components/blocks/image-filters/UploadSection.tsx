import type React from "react"
import { Upload } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useDropzone } from 'react-dropzone'

const acceptedFileTypes = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
}

type SampleImage = {
  id: string
  src: string
  original: string
  alt: string
}

interface UploadSectionProps {
  sampleImages: SampleImage[]
  onImageSelect: (imageUrl: string) => void
}

export default function UploadSection({ sampleImages, onImageSelect }: UploadSectionProps) {
  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        onImageSelect(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    multiple: false,
  })

  const handleSampleImageClick = (src: string) => {
    onImageSelect(src)
  }

  return (
    <div 
      {...getRootProps()}
      className="flex flex-col h-full"
    >
      <div className="w-full flex-1 border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col relative cursor-pointer">
        <input {...getInputProps()} />

        <div className={`flex-1 flex flex-col items-center justify-center ${isDragActive ? 'hidden' : ''}`}>
          <label className="mb-6">
            <Button 
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-6 px-4 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Upload className="w-5 h-5" size={24} />
              <span>Upload your photo</span>
            </Button>
          </label>

          <p className="text-gray-500 text-xs">Or drop an image</p>
        </div>

        <div className={`mt-auto w-fit mx-auto relative z-10 ${isDragActive ? 'hidden' : ''}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="h-[1px] flex-1 bg-gray-200" />
            <p className="text-center text-gray-500 text-xs whitespace-nowrap">Try with one of these</p>
            <div className="h-[1px] flex-1 bg-gray-200" />
          </div>
          <div className="flex justify-center">
            <div className="grid grid-cols-5 gap-2 w-fit">
              {sampleImages.map((image) => (
                <button
                  key={image.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSampleImageClick(image.original);
                  }}
                  className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 hover:border-gray-400 transition-colors"
                >
                  <Image
                    src={image.src || "/placeholder.svg"}
                    alt={image.alt}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {isDragActive && (
          <div className="absolute inset-0 bg-primary/10 flex items-center justify-center rounded-lg border-2 border-dashed border-primary z-50">
            <p className="text-primary text-xl font-medium">Drop your image here</p>
          </div>
        )}
      </div>
    </div>
  )
} 