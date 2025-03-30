import React from 'react'
import Link from 'next/link'
import { ImageCardProps } from '../ImageList'
import { ClientImage } from '../ClientImage'
import { CopyButton } from '@/components/ui/buttons/copy'
// import { RemixButton } from '@/components/ui/buttons/remix'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
// import { FavoriteButton } from '@/components/ui/buttons/favorite'
import { ShareDropdownMenu } from '@/components/ui/ShareDropdownMenu'
import { DownloadDropdownMenu } from '@/components/ui/DownloadDropdownMenu'
import CollapsibleTags from './CollapsibleTags'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

export const ImageCardRelated: React.FC<ImageCardProps> = ({
  page,
  initialVisibleTags = 3,
  defaultExpanded = false,
}) => {
  const image = page.images[0] // Assuming we're working with the first image

  if (!image) return null

  const hasTags = page.tags && page.tags.length > 0
  const title = hasTags ? image.title || page.title || '' : ''
  const prompt =
    (hasTags ? image.prompt || page.prompt : page.prompt || image.prompt) ||
    image.description ||
    page.description ||
    ''
  const description = hasTags
    ? image.description || page.description || ''
    : prompt
  const href = page.slug ? `/image/${page.slug}` : ''

  return (
    <Card className="overflow-hidden">
      <div className="relative group">
        <Link href={href}>
          <ClientImage
            src={image.image_url}
            alt={description}
            imageId={image.id}
            isPublic={image.is_public}
            isNsfw={image.is_nsfw}
            imageWidth={image.image_width}
            imageHeight={image.image_height}
          />
        </Link>
        {page.images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            {page.images.length} images
          </div>
        )}

        {/* Top right remix button */}
        {/* <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <RemixButton
            prompt={prompt}
            className="bg-green-500 text-white p-2 hover:bg-green-600"
          />
        </div> */}

        {/* Bottom overlay with user avatar */}
        <div className="absolute bottom-0 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {image.user && (
            <div className="flex items-center gap-2 p-2">
              <Avatar className="w-8 h-8 cursor-pointer">
                <AvatarImage
                  src={image.user.avatar_url}
                  alt={image.user.nickname}
                />
                <AvatarFallback>{image.user.nickname[0]}</AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>
      </div>

      <div className={`w-full px-4 ${hasTags ? 'py-4' : 'pt-4'}`}>
        <div className="flex justify-between items-center gap-2 mb-3 min-h-[32px]">
          {title && (
            <Link href={href} className="flex-1 min-w-0 self-center">
              <h3 className="text-sm font-semibold text-[#636262] break-words line-clamp-2 leading-normal">
                {title}
              </h3>
            </Link>
          )}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* <FavoriteButton
              imageId={image.id}
              initialFavoriteCount={image.hearts || 0}
              initialIsFavorited={image.is_favorited || false}
              imagePageUrl={href}
            /> */}
            {image.is_public && !image.is_nsfw ? (
              <ShareDropdownMenu
                image={image}
                variant="ghost"
                size="icon"
                iconOnly={true}
                alignWithIcons={true}
              />
            ) : (
              <DownloadDropdownMenu
                image={image}
                variant="ghost"
                size="icon"
                iconOnly={true}
                alignWithIcons={true}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-2">
          {image.is_nsfw && (
            <Badge variant="destructive" className="bg-red-500 text-white">
              NSFW
            </Badge>
          )}
          {!image.is_public && (
            <Badge
              variant="outline"
              className="border-yellow-500 text-yellow-500"
            >
              Private
            </Badge>
          )}
        </div>

        {!hasTags && (
          <div className="flex justify-end gap-2 mb-2">
            <CopyButton text={prompt} />
            {/* <RemixButton prompt={prompt} /> */}
          </div>
        )}

        {hasTags && (
          <div className="mt-2">
            <CollapsibleTags
              tags={page.tags}
              initialVisibleTags={initialVisibleTags}
              cardId={image.id}
              defaultExpanded={defaultExpanded}
            />
          </div>
        )}
      </div>
    </Card>
  )
}

export default ImageCardRelated
