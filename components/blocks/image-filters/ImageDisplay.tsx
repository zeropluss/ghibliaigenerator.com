import Image from "next/image"
import { Upload, SquareSplitHorizontal, Loader2 } from "lucide-react"
import { useState } from "react"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"

interface ImageDisplayProps {
  uploadedImage: string | null
  generatedImage: string | null
  onReupload: () => void
  isGenerating: boolean
  progress: string
}

export default function ImageDisplay({
  uploadedImage,
  generatedImage,
  onReupload,
  isGenerating,
  progress
}: ImageDisplayProps) {
  const [isShowingOriginal, setIsShowingOriginal] = useState(false)

  return (
    <div className="relative rounded-lg overflow-hidden bg-gray-100 h-full min-h-[360px]">
      {isGenerating && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
          {progress && (
            <p className="text-white text-sm">{progress}</p>
          )}
        </div>
      )}
      {uploadedImage && !generatedImage && (
        <div className="relative h-full">
          <Image src={uploadedImage} alt="Uploaded image" fill className="object-contain" />
          <button
            onClick={onReupload}
            disabled={isGenerating}
            className={`absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-md shadow-md transition-colors ${
              isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white'
            }`}
          >
            <Upload className="w-5 h-5" />
          </button>
        </div>
      )}

      {uploadedImage && generatedImage && (
        <div className="relative h-full">
          <Image 
            src={isShowingOriginal ? uploadedImage : generatedImage} 
            alt={isShowingOriginal ? "Original image" : "Generated image"} 
            fill 
            className="object-contain transition-opacity duration-200" 
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onMouseDown={() => setIsShowingOriginal(true)}
                    onMouseUp={() => setIsShowingOriginal(false)}
                    onMouseLeave={() => setIsShowingOriginal(false)}
                    className="bg-white/80 backdrop-blur-sm p-2 rounded-md shadow-md hover:bg-white transition-colors"
                  >
                    <SquareSplitHorizontal className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Hold to compare
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onReupload}
                    disabled={isGenerating}
                    className={`bg-white/80 backdrop-blur-sm p-2 rounded-md shadow-md transition-colors ${
                      isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white'
                    }`}
                  >
                    <Upload className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  Reupload
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      )}
    </div>
  )
} 