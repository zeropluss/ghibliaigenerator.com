'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Icons } from '@/components/ui/icons'
import { FluxImage } from '@/types/blocks/image'
import {
  FacebookShareButton,
  TwitterShareButton,
  PinterestShareButton,
  LinkedinShareButton,
  EmailShareButton,
} from 'react-share'
import { toast } from 'sonner'
import { sendGTMEvent } from '@next/third-parties/google'

interface ShareIconsProps {
  image: FluxImage
}

export function ShareIcons({ image }: ShareIconsProps) {
  const shareUrl = image.flux_image_page_slug
    ? `https://flux-image.com/image/${image.flux_image_page_slug}`
    : 'https://flux-image.com'

  const showToast = (msg: string) => {
    toast.success(msg)
  }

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

  const shareToThreads = () => {
    const text = `Great Artwork ${shareUrl}`
    window.open(
      `https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`,
      '_blank'
    )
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
        source: 'ShareIcons',
      },
    })
  }

  return (
    <div className="flex space-x-2">
      <Button
        onClick={() => {
          shareToImgur()
          handleShare('imgur')
        }}
        className="p-0 bg-transparent hover:bg-transparent"
      >
        <Icons.imgur className="h-5 w-5 text-muted-foreground" />
      </Button>
      <PinterestShareButton
        url={shareUrl}
        media={image.image_url}
        description={image.title}
        onClick={() => handleShare('pinterest')}
      >
        <Icons.pinterest className="h-5 w-5 text-muted-foreground" />
      </PinterestShareButton>
      <FacebookShareButton
        url={shareUrl}
        onClick={() => handleShare('facebook')}
      >
        <Icons.facebook className="h-5 w-5 text-muted-foreground" />
      </FacebookShareButton>
      <TwitterShareButton
        url={shareUrl}
        title={image.title}
        onClick={() => handleShare('twitter')}
      >
        <Icons.twitter className="h-5 w-5 text-muted-foreground" />
      </TwitterShareButton>
      <Button
        onClick={() => {
          shareToReddit()
          handleShare('reddit')
        }}
        className="p-0 bg-transparent hover:bg-transparent"
      >
        <Icons.reddit className="h-5 w-5 text-muted-foreground" />
      </Button>
      <Button
        onClick={() => {
          shareToThreads()
          handleShare('threads')
        }}
        className="p-0 bg-transparent hover:bg-transparent"
      >
        <Icons.threads className="h-5 w-5 text-muted-foreground" />
      </Button>
      <LinkedinShareButton
        url={shareUrl}
        title={image.title}
        onClick={() => handleShare('linkedin')}
      >
        <Icons.linkedin className="h-5 w-5 text-muted-foreground" />
      </LinkedinShareButton>
      <EmailShareButton
        url={shareUrl}
        subject={image.title}
        body={`Check out this image: ${shareUrl}`}
        onClick={() => handleShare('email')}
      >
        <Icons.mail className="h-5 w-5 text-muted-foreground" />
      </EmailShareButton>
      <Button
        onClick={() => {
          copyMarkdown()
          handleShare('copy_markdown')
        }}
        className="p-0 bg-transparent hover:bg-transparent"
      >
        <Icons.markdown className="h-5 w-5 text-muted-foreground" />
      </Button>
      <Button
        onClick={() => {
          copyImageUrl()
          handleShare('copy_link')
        }}
        className="p-0 bg-transparent hover:bg-transparent"
      >
        <Icons.link className="h-5 w-5 text-muted-foreground" />
      </Button>
    </div>
  )
}
