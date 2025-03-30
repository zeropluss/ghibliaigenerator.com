"use client"
import * as React from "react"
import { Check, Info, Download, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export const runtime = 'edge';

const STYLE_PRESETS = [
  {
    name: "Synthwave",
    image: "/placeholder.svg?height=100&width=100",
  },
  {
    name: "Digital art",
    image: "/placeholder.svg?height=100&width=100",
  },
  {
    name: "Palette knife",
    image: "/placeholder.svg?height=100&width=100",
  },
  {
    name: "Watercolor",
    image: "/placeholder.svg?height=100&width=100",
  },
  {
    name: "Oil painting",
    image: "/placeholder.svg?height=100&width=100",
  },
  {
    name: "Pixel art",
    image: "/placeholder.svg?height=100&width=100",
  },
]

function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  )
}

export default function ImageGenerator() {
  const [selectedStyle, setSelectedStyle] = React.useState<string>()

  return (
    <TooltipProvider>
      <div className="flex h-screen">
        {/* Left Sidebar */}
        <div className="w-[320px] border-r h-screen overflow-auto bg-background">
          <div className="p-6 grid gap-8">
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold">Image Generator</h2>
              <p className="text-sm text-muted-foreground">Powered by Image-to-Image.com</p>
            </div>

            {/* Reference Images */}
            <div className="grid gap-4">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">Reference images</h3>
              </div>
              <div className="flex gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Label className="text-muted-foreground text-sm">Style</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>Optional style reference image</TooltipContent>
                    </Tooltip>
                  </div>
                  <Card className="w-32 h-32 flex items-center justify-center border-dashed cursor-pointer hover:bg-accent/50 transition-colors">
                    <Button variant="ghost" size="icon">
                      <PlusIcon className="h-8 w-8 text-muted-foreground" />
                    </Button>
                  </Card>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Label className="text-sm">Composition</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3.5 w-3.5" />
                      </TooltipTrigger>
                      <TooltipContent>Required composition reference</TooltipContent>
                    </Tooltip>
                  </div>
                  <Card className="w-32 h-32 flex items-center justify-center border-2 cursor-pointer hover:bg-accent/50 transition-colors">
                    <Button variant="ghost" size="icon">
                      <PlusIcon className="h-8 w-8" />
                    </Button>
                  </Card>
                </div>
              </div>
            </div>

            {/* Image Size */}
            <div className="grid gap-3">
              <Label>Image size</Label>
              <Select defaultValue="square">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="square">Square (1:1)</SelectItem>
                  <SelectItem value="portrait">Portrait (3:4)</SelectItem>
                  <SelectItem value="landscape">Landscape (4:3)</SelectItem>
                  <SelectItem value="wide">Wide (16:9)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Content Type */}
            <div className="grid gap-3">
              <Label>Content type</Label>
              <Select defaultValue="art">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="art">Art</SelectItem>
                  <SelectItem value="photo">Photo</SelectItem>
                  <SelectItem value="graphic">Graphic</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Style Filters */}
            <div className="grid gap-4">
              <Label>Styles</Label>
              <div className="flex flex-wrap gap-2">
                {["Popular", "Movements", "Themes", "Techniques", "Effects", "Materials", "Concepts"].map((filter) => (
                  <Button key={filter} variant="secondary" size="sm" className="rounded-full">
                    {filter}
                  </Button>
                ))}
              </div>
            </div>

            {/* Style Presets */}
            <div className="grid grid-cols-2 gap-3">
              {STYLE_PRESETS.map((preset) => (
                <Button
                  key={preset.name}
                  variant="outline"
                  className={cn(
                    "h-auto flex-col items-start gap-2 p-2",
                    selectedStyle === preset.name && "ring-2 ring-primary ring-offset-2",
                  )}
                  onClick={() => setSelectedStyle(preset.name)}
                >
                  <div className="aspect-square w-full relative overflow-hidden rounded-md">
                    <img src={preset.image || "/placeholder.svg"} alt={preset.name} className="object-cover" />
                    {selectedStyle === preset.name && (
                      <div className="absolute inset-0 bg-black/60 grid place-items-center">
                        <Check className="h-8 w-8 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="text-xs font-medium">{preset.name}</div>
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col h-screen bg-muted/30">
          {/* Header */}
          <header className="flex items-center justify-between p-4 border-b bg-background">
            <h1 className="text-2xl font-semibold">Image to Image Generator</h1>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download all
            </Button>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-hidden relative bg-gray-300">
            {/* Responsive container for the generated image */}
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <div className="relative inline-block">
                <img
                  src="/imgs/showcases/1.jpg"
                  alt="Generated cute cartoon animals"
                  className="max-w-[512px] max-h-[512px] w-auto h-auto bg-white shadow-lg rounded-lg"
                />
              </div>
            </div>
          </main>

          {/* Prompt Input and Controls (Fixed at bottom) */}
          <div className="bg-background border-t">
            <div className="max-w-3xl mx-auto p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prompt">Prompt</Label>
                <Textarea
                  id="prompt"
                  placeholder="A cute cartoon-style illustration of a fluffy cat and a small puppy cuddling inside a heart-shaped blanket, surrounded by floating hearts and a pastel pink background."
                  className="min-h-[100px]"
                />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Label htmlFor="num-variations">Variations</Label>
                  <Select defaultValue="1">
                    <SelectTrigger className="w-[80px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch id="enhance-prompt" />
                    <Label htmlFor="enhance-prompt">Enhance prompt</Label>
                  </div>
                  <Button>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

