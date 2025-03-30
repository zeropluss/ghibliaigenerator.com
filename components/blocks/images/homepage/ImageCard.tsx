import React from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
// import { RemixButton } from '@/components/buttons/remix'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { ShareDropdownMenu } from '@/components/ui/ShareDropdownMenu'
import CollapsibleTags from './CollapsibleTags'
import { FluxImagePage, FluxImage } from '@/types/blocks/image'
import { DownloadDropdownMenu } from '@/components/ui/DownloadDropdownMenu'
import { ClientImage } from '../ClientImage'

interface ImageCardProps {
  page: FluxImagePage
  initialVisibleTags?: number
  defaultExpanded?: boolean
}

const h3Templates = [
  { template: '{model_name} Image', weight: 20 },
  { template: '{separate_model_name} Image Generator', weight: 10 },
  { template: '{model_name} AI', weight: 20 },
  { template: '{separate_model_name} AI', weight: 20 },
  { template: 'Flux AI Image', weight: 20 },
  { template: 'Flux AI', weight: 20 },
  { template: 'Flux Image Generator', weight: 20 },
  { template: 'Flux AI Image Generator', weight: 20 },
]

const getRandomH3Content = (image: FluxImage, date: Date) => {
  const seed =
    date.getFullYear() * 10000 +
    (date.getMonth() + 1) * 100 +
    date.getDate() +
    parseInt(image.id)
  let random = Math.sin(seed) * 10000
  random = random - Math.floor(random)

  const totalWeight = h3Templates.reduce(
    (sum, template) => sum + template.weight,
    0
  )
  let randomWeight = random * totalWeight
  const separateModelName = image.model_name.replace(/\.1-/g, ' ')

  for (const template of h3Templates) {
    if (randomWeight < template.weight) {
      return template.template
        .replace('{model_name}', image.model_name)
        .replace('{separate_model_name}', separateModelName)
    }
    randomWeight -= template.weight
  }

  return h3Templates[0].template.replace('{model_name}', image.model_name)
}

export const ImageCard: React.FC<ImageCardProps> = ({
  page,
  initialVisibleTags = 3,
  defaultExpanded = false,
}) => {
  if (!page.images || page.images.length === 0) {
    return null
  }

  const href = page.slug && page.slug.length ? `/image/${page.slug}` : ''
  const image = page.images[0]
  const { image_width, image_height } = image

  const h3Content = getRandomH3Content(image, new Date())

  return (
    <div className="rounded-md bg-white overflow-hidden shadow">
      <div className="relative group">
        <Link href={href}>
          <ClientImage
            src={image.image_url}
            alt={page.description || ''}
            imageId={image.id}
            isPublic={image.is_public}
            isNsfw={image.is_nsfw}
            imageWidth={image_width}
            imageHeight={image_height}
          />
        </Link>
        {page.images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            {page.images.length} images
          </div>
        )}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* <RemixButton
            prompt={page.prompt || page.description || ''}
            className="bg-green-500 text-white p-2 hover:bg-green-600"
          /> */}
        </div>
        {image.user && (
          <div className="absolute bottom-0 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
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
      <div className="p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-semibold">{h3Content}</h3>
          <div className="flex items-center space-x-2">
            {/* <RemixButton
              prompt={page.description || page.prompt || ''}
              className="text-gray-500 hover:text-green-500 pr-2"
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
        <Link href={href}>
          <p className="font-normal text-[#636262]">{page.title}</p>
        </Link>
        <div className="mt-2">
          {image.is_nsfw && (
            <Badge variant="destructive" className="bg-red-500 text-white mr-2">
              NSFW
            </Badge>
          )}
          {!image.is_public && (
            <Badge
              variant="outline"
              className="border-yellow-500 text-yellow-500 mr-2"
            >
              Private
            </Badge>
          )}
          {page.tags && (
            <CollapsibleTags
              tags={page.tags}
              initialVisibleTags={initialVisibleTags}
              cardId={page.slug || image.id.toString()}
              image={image}
              defaultExpanded={defaultExpanded}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default ImageCard
