'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { FaEye } from 'react-icons/fa'

interface LazyImageProps {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  priority?: boolean
  style?: React.CSSProperties
  bottomElement?: React.ReactNode
}

const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  style,
  bottomElement,
}) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleImageClick = () => {
    setIsFullscreen(true)
  }

  const handleCloseFullscreen = () => {
    setIsFullscreen(false)
  }

  return (
    <>
      <div
        className={`relative overflow-hidden ${isMobile ? 'w-full' : 'w-full h-full'}`}
        style={{
          maxWidth: '100%',
          aspectRatio: `${width} / ${height}`,
          ...style,
        }}
      >
        <div
          className="relative w-full h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Image
            src={src}
            alt={alt}
            fill
            className={`object-contain ${className} cursor-pointer`}
            style={{
              opacity: isLoaded ? 1 : 0,
              transition: 'opacity 0.5s ease-in-out',
            }}
            onLoad={() => setIsLoaded(true)}
            loading={priority ? 'eager' : 'lazy'}
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
            crossOrigin="anonymous"
            onClick={handleImageClick}
          />
          {isHovered && isLoaded && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center text-white cursor-pointer"
              onClick={handleImageClick}
            >
              <div className="bg-black bg-opacity-70 rounded-full p-3">
                <FaEye className="text-3xl" />
              </div>
              <span className="text-lg font-semibold mt-2 bg-black bg-opacity-70 px-2 py-1 rounded">
                Click to expand
              </span>
            </div>
          )}
        </div>
        {!isLoaded && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse" />
        )}
        {bottomElement && (
          <div className="absolute bottom-0 left-0 right-0">
            {bottomElement}
          </div>
        )}
      </div>
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90"
          onClick={handleCloseFullscreen}
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-contain"
            unoptimized
            crossOrigin="anonymous"
            priority
          />
          <button
            className="absolute top-4 right-4 text-white text-2xl"
            onClick={handleCloseFullscreen}
          >
            &times;
          </button>
        </div>
      )}
    </>
  )
}

export default LazyImage
