import React from 'react'
import { FluxImagePage } from '@/types/blocks/image'
import ImageCard from './related/ImageCard'

export type ImageCardProps = {
  page: FluxImagePage
  initialVisibleTags?: number
  defaultExpanded?: boolean
}

type CardComponentType = React.ComponentType<ImageCardProps>

interface ImageListProps {
  pages: FluxImagePage[]
  title?: string
  isH1?: boolean
  subtitle?: string
  columns?: 1 | 2 | 3 | 4
  className?: string
  initialVisibleTags?: number
  defaultExpanded?: boolean
  CardComponent?: CardComponentType
}

export const ImageList: React.FC<ImageListProps> = ({
  pages,
  title,
  isH1 = false,
  subtitle,
  columns = 3,
  className = '',
  initialVisibleTags = 3,
  defaultExpanded = false,
  CardComponent = ImageCard,
}) => {
  const columnClass = {
    1: 'columns-1',
    2: 'columns-1 md:columns-2',
    3: 'columns-1 md:columns-2 lg:columns-3',
    4: 'columns-1 md:columns-2 lg:columns-3 xl:columns-4',
  }[columns]

  return (
    <div className={className}>
      {title &&
        (isH1 ? (
          <h1 className="text-xl text-green-700 font-semibold capitalize md:text-3xl mb-4 md:mb-6">
            {title}
          </h1>
        ) : (
          <h2 className="text-xl text-green-700 font-semibold capitalize md:text-3xl mb-4 md:mb-6">
            {title}
          </h2>
        ))}
      {subtitle && <h3 className="text-gray-500 mb-4 md:mb-6">{subtitle}</h3>}
      <div className={`${columnClass} gap-4`}>
        {pages.map((page, index) => (
          <div
            key={`${page.slug}_${index}`}
            className="break-inside-avoid mb-4"
          >
            <CardComponent
              page={page}
              initialVisibleTags={initialVisibleTags}
              defaultExpanded={defaultExpanded}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default ImageList
