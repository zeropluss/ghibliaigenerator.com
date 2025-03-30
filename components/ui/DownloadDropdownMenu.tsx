'use client'
import React, { useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { Button } from '@/components/ui/button'
import { FaDownload, FaImage, FaFileImage, FaCopy } from 'react-icons/fa'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { FluxImage } from '@/types/blocks/image'
import { sendGTMEvent } from '@next/third-parties/google'

interface DownloadDropdownMenuProps {
  image: FluxImage
  variant?: 'default' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  iconOnly?: boolean
  alignWithIcons?: boolean
  buttonText?: string
}

export function DownloadDropdownMenu({
  image,
  variant = 'default',
  size = 'default',
  iconOnly = false,
  alignWithIcons = false,
  buttonText = '',
}: DownloadDropdownMenuProps) {
  const [isConverting, setIsConverting] = useState(false)

  const showToast = (msg: string) => {
    toast.success(msg)
  }

  const getFileName = (format: string) => {
    const baseFileName = image.title
      ? image.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()
      : 'image'
    return `flux-image.com_${baseFileName}.${format}`
  }

  const convertAndDownload = async (
    format: 'jpeg' | 'png' | 'webp' | 'gif'
  ) => {
    setIsConverting(true)
    try {
      let blob: Blob;
      if (typeof image.image_url === 'string' && image.image_url.startsWith('data:')) {
        // Handle base64 image
        const base64Data = image.image_url.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        blob = new Blob([byteArray], { type: 'image/jpeg' });
      } else {
        // Handle regular URL
        const response = await fetch(image.image_url, { mode: 'cors' });
        blob = await response.blob();
      }

      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = URL.createObjectURL(blob)

      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
      })

      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Unable to get canvas context')
      ctx.drawImage(img, 0, 0)

      let convertedBlob: Blob
      if (format === 'gif') {
        convertedBlob = blob
      } else {
        convertedBlob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), `image/${format}`, 1)
        )
      }

      const url = URL.createObjectURL(convertedBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = getFileName(format)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      showToast(`Image downloaded as ${format.toUpperCase()}`)

      sendGTMEvent({
        event: 'image_download',
        image_id: image.id,
        image_download: {
          image_title: image.title,
          format: format,
        },
      })
    } catch (error) {
      toast.error('Failed to download image')
      console.error(error)
    } finally {
      setIsConverting(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      const response = await fetch(image.image_url, { mode: 'cors' })
      const blob = await response.blob()

      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = URL.createObjectURL(blob)

      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
      })

      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Unable to get canvas context')
      ctx.drawImage(img, 0, 0)

      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                [blob.type]: blob,
              }),
            ])
            showToast('Image copied to clipboard')
          } catch (clipboardError) {
            try {
              await canvas.toBlob(async (pngBlob) => {
                if (pngBlob) {
                  const item = new ClipboardItem({ 'image/png': pngBlob })
                  await navigator.clipboard.write([item])
                  showToast('Image copied to clipboard (as PNG)')
                }
              }, 'image/png')
            } catch (fallbackError) {
              toast.error('Failed to copy image to clipboard')
              console.error(fallbackError)
            }
          }
        } else {
          throw new Error('Failed to create blob from canvas')
        }
      }, 'image/png')
    } catch (error) {
      console.error(error)
      toast.error('Failed to copy image to clipboard')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn(
            alignWithIcons && 'w-10 p-0 aspect-square',
            'flex items-center justify-center'
          )}
          disabled={isConverting}
        >
          {iconOnly || alignWithIcons ? (
            <FaDownload className="h-6 w-6" />
          ) : (
            <>
              <FaDownload className="h-6 w-6 mr-2" />
              {buttonText && <span>{buttonText}</span>}
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top">
        <DropdownMenuItem
          onSelect={() => convertAndDownload('jpeg')}
          disabled={isConverting}
        >
          <FaImage className="mr-2 h-4 w-4" />
          Download as JPG
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => convertAndDownload('png')}
          disabled={isConverting}
        >
          <FaFileImage className="mr-2 h-4 w-4" />
          Download as PNG
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => convertAndDownload('webp')}
          disabled={isConverting}
        >
          <FaFileImage className="mr-2 h-4 w-4" />
          Download as WebP
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => convertAndDownload('gif')}
          disabled={isConverting}
        >
          <FaFileImage className="mr-2 h-4 w-4" />
          Download as GIF
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            copyToClipboard()
            sendGTMEvent({
              event: 'image_download',
              image_id: image.id,
              image_download: {
                image_title: image.title,
                format: 'clipboard',
              },
            })
          }}
          disabled={isConverting}
        >
          <FaCopy className="mr-2 h-4 w-4" />
          Copy to Clipboard
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            window.open(image.image_url, '_blank')
            sendGTMEvent({
              event: 'image_download',
              image_id: image.id,
              image_download: {
                image_title: image.title,
                format: 'original',
              },
            })
          }}
        >
          <FaDownload className="mr-2 h-4 w-4" />
          Open Original
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
