'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { FluxImage } from '@/types/blocks/image'

interface CollapsibleTagsProps {
  tags: Array<{ name: string; slug: string }>
  initialVisibleTags: number
  cardId: string
  image: FluxImage
  defaultExpanded?: boolean
}

const CollapsibleTags: React.FC<CollapsibleTagsProps> = ({
  tags,
  initialVisibleTags,
  cardId,
  image,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const hasMoreTags = tags.length > initialVisibleTags

  const toggleExpansion = () => {
    setIsExpanded(!isExpanded)
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-2 mt-2 pr-6">
        {tags.map((tag, index) => (
          <Link
            href={`/images/${tag.slug}`}
            key={`${cardId}-${tag.slug}`}
            className={
              index >= initialVisibleTags && !isExpanded
                ? 'hidden data-[expanded=true]:inline-flex'
                : 'inline-flex'
            }
          >
            <Badge variant="secondary">{tag.name}</Badge>
          </Link>
        ))}
      </div>
      {(hasMoreTags || image.metadata) && (
        <button
          onClick={toggleExpansion}
          className="absolute top-0 right-0 cursor-pointer"
          data-expanded={isExpanded}
          aria-expanded={isExpanded}
          aria-controls={`metadata-${cardId}`}
        >
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-gray-700" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-700" />
          )}
        </button>
      )}
      <div
        id={`metadata-${cardId}`}
        className="mt-2 text-sm text-gray-600 hidden data-[expanded=true]:block"
        data-expanded={isExpanded}
      >
        <Table>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">Flux Image</TableCell>
              <TableCell>
                {image.image_width}x{image.image_height}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Flux AI</TableCell>
              <TableCell>{image.model_name}</TableCell>
            </TableRow>
            {image.metadata?.subject && (
              <>
                <TableRow>
                  <TableCell className="font-medium">Flux Generation</TableCell>
                  <TableCell>{image.metadata.subject.main_subject}</TableCell>
                </TableRow>
                {image.metadata.subject.secondary_elements && (
                  <TableRow>
                    <TableCell className="font-medium">
                      Image Elements
                    </TableCell>
                    <TableCell>
                      {image.metadata.subject.secondary_elements.join(', ')}
                    </TableCell>
                  </TableRow>
                )}
                {image.metadata.subject.emotions_evoked && (
                  <TableRow>
                    <TableCell className="font-medium">
                      Emotions Generated
                    </TableCell>
                    <TableCell>
                      {image.metadata.subject.emotions_evoked.join(', ')}
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
            {image.metadata?.commercial_uses && (
              <>
                {image.metadata.commercial_uses.suitable_industries && (
                  <TableRow>
                    <TableCell className="font-medium">
                      Flux Industries
                    </TableCell>
                    <TableCell>
                      {image.metadata.commercial_uses.suitable_industries.join(
                        ', '
                      )}
                    </TableCell>
                  </TableRow>
                )}
                {image.metadata.commercial_uses.potential_uses && (
                  <TableRow>
                    <TableCell className="font-medium">Image Uses</TableCell>
                    <TableCell>
                      {image.metadata.commercial_uses.potential_uses.join(', ')}
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default CollapsibleTags
