'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface CollapsibleTagsProps {
  tags: Array<{ name: string; slug: string }>
  initialVisibleTags: number
  cardId: string
  defaultExpanded?: boolean
}

const CollapsibleTags: React.FC<CollapsibleTagsProps> = ({
  tags,
  initialVisibleTags,
  cardId,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const hasMoreTags = tags.length > initialVisibleTags
  const initialTags = tags.slice(0, initialVisibleTags)
  const remainingTags = tags.slice(initialVisibleTags)

  return (
    <div className="relative">
      {/* Initial tags - always visible */}
      <div className="flex flex-wrap items-center gap-2 mt-2 pr-6">
        {initialTags.map((tag) => (
          <Link
            href={`/images/${tag.slug}`}
            key={`${cardId}-${tag.slug}`}
            className="inline-flex"
          >
            <Badge variant="secondary">{tag.name}</Badge>
          </Link>
        ))}

        {hasMoreTags && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="cursor-pointer"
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
      </div>

      {/* Remaining tags - visible when expanded */}
      <div className={`${!isExpanded ? 'hidden' : ''}`}>
        {remainingTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {remainingTags.map((tag) => (
              <Link
                href={`/images/${tag.slug}`}
                key={`${cardId}-${tag.slug}`}
                className="inline-flex"
              >
                <Badge variant="secondary">{tag.name}</Badge>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CollapsibleTags
