'use client'
import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Icons } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import {
  PinterestShareButton,
  WhatsappShareButton,
  FacebookShareButton,
  TwitterShareButton,
  LinkedinShareButton,
  TumblrShareButton,
} from 'react-share'
import { toast } from 'sonner'
import { FluxImage } from '@/types/blocks/image'
import { sendGTMEvent } from '@next/third-parties/google'

interface ShareDropdownMenuProps {
  image: FluxImage
  variant?: 'default' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  iconOnly?: boolean
  alignWithIcons?: boolean
}

export function ShareDropdownMenu({
  image,
  variant = 'default',
  size = 'default',
  iconOnly = false,
  alignWithIcons = false,
}: ShareDropdownMenuProps) {
  const showToast = (msg: string) => {
    toast.success(msg)
  }

  const shareUrl = image.flux_image_page_slug
    ? `https://flux-image.com/image/${image.flux_image_page_slug}`
    : 'https://flux-image.com'

  const copyImageUrl = async () => {
    const copyUrl = image.flux_image_page_slug ? shareUrl : image.image_url
    await navigator.clipboard.writeText(copyUrl)
    showToast('Image URL copied to clipboard')
  }

  const copyMarkdown = async () => {
    const markdown = `[![${image.title}](${image.image_url})](${shareUrl})`
    await navigator.clipboard.writeText(markdown)
    showToast('Markdown copied to clipboard')
  }

  const shareToImgur = async () => {
    await navigator.clipboard.writeText(image.image_url)
    showToast('URL Copied. Paste to Imgur.')
    setTimeout(() => {
      window.open(
        `https://imgur.com/upload?url=${encodeURIComponent(image.image_url)}`,
        '_blank'
      )
    }, 2000)
  }

  const shareToReddit = async () => {
    await navigator.clipboard.writeText(shareUrl)
    showToast('URL Copied. Paste to Reddit.')
    setTimeout(() => {
      window.open(
        `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(image.title)}`,
        '_blank'
      )
    }, 2000)
  }

  const handleShare = (platform: string) => {
    sendGTMEvent({
      event: 'share_image',
      image_id: image.id,
      share_image: {
        platform,
        source: 'ShareDropdownMenu',
      },
    })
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
        >
          {iconOnly || alignWithIcons ? (
            <Icons.share className="h-6 w-6" />
          ) : (
            <>
              <span className="mr-2">Share</span>
              <Icons.share className="h-6 w-6" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top">
        <div className="grid grid-cols-4 gap-2 p-2">
          <PinterestShareButton
            url={shareUrl}
            media={image.image_url}
            description={image.title}
            onClick={() => handleShare('pinterest')}
          >
            <Icons.pinterest className="h-6 w-6 text-red-600 hover:text-red-700" />
          </PinterestShareButton>
          <WhatsappShareButton
            url={shareUrl}
            title={image.title}
            onClick={() => handleShare('whatsapp')}
          >
            <Icons.whatsapp className="h-6 w-6 text-green-500 hover:text-green-600" />
          </WhatsappShareButton>
          <FacebookShareButton
            url={shareUrl}
            hashtag={image.title}
            onClick={() => handleShare('facebook')}
          >
            <Icons.facebook className="h-6 w-6 text-blue-600 hover:text-blue-700" />
          </FacebookShareButton>
          <TwitterShareButton
            url={shareUrl}
            related={['flux_image']}
            title={image.title}
            onClick={() => handleShare('twitter')}
          >
            <Icons.twitter className="h-6 w-6 text-blue-400 hover:text-blue-500" />
          </TwitterShareButton>
          <Button
            onClick={() => {
              shareToReddit()
              handleShare('reddit')
            }}
            className="p-0 bg-transparent hover:bg-transparent"
          >
            <Icons.reddit className="h-6 w-6 text-orange-600 hover:text-orange-700" />
          </Button>
          <LinkedinShareButton
            url={shareUrl}
            title={image.title}
            onClick={() => handleShare('linkedin')}
          >
            <Icons.linkedin className="h-6 w-6 text-blue-700 hover:text-blue-800" />
          </LinkedinShareButton>
          <TumblrShareButton
            url={shareUrl}
            title={image.title}
            onClick={() => handleShare('tumblr')}
          >
            <Icons.tumblr className="h-6 w-6 text-blue-800 hover:text-blue-900" />
          </TumblrShareButton>
          <Button
            onClick={() => {
              shareToImgur()
              handleShare('imgur')
            }}
            className="p-0 bg-transparent hover:bg-transparent"
          >
            <Icons.imgur className="h-6 w-6" />
          </Button>
        </div>
        <DropdownMenuItem
          onSelect={() => {
            copyImageUrl()
            handleShare('copy_link')
          }}
        >
          <Icons.copy className="mr-2 h-4 w-4" />
          Copy Link
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            copyMarkdown()
            handleShare('copy_markdown')
          }}
        >
          <Icons.copy className="mr-2 h-4 w-4" />
          Copy Markdown
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
