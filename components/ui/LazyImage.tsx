'use client'

import { useState, useEffect, useRef } from 'react'
import { useInView } from 'react-intersection-observer'

interface LazyImageProps {
  src: string
  alt: string
  className?: string
  placeholderClassName?: string
  fallbackSrc?: string
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide'
  onLoad?: () => void
  onError?: () => void
}

export function LazyImage({
  src,
  alt,
  className = '',
  placeholderClassName = '',
  fallbackSrc = '/images/placeholder.png',
  aspectRatio = 'square',
  onLoad,
  onError
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isError, setIsError] = useState(false)
  const [currentSrc, setCurrentSrc] = useState(src)
  const imgRef = useRef<HTMLImageElement>(null)
  
  const { ref: inViewRef, inView } = useInView({
    threshold: 0,
    rootMargin: '50px 0px',
    triggerOnce: true
  })

  useEffect(() => {
    if (inView && !isLoaded && !isError) {
      // Preload image
      const img = new Image()
      img.src = src
      img.onload = () => {
        setIsLoaded(true)
        onLoad?.()
      }
      img.onerror = () => {
        setIsError(true)
        setCurrentSrc(fallbackSrc)
        onError?.()
      }
    }
  }, [inView, src, isLoaded, isError, fallbackSrc, onLoad, onError])

  const aspectRatioClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    wide: 'aspect-[16/9]'
  }

  return (
    <div 
      ref={inViewRef}
      className={`relative overflow-hidden bg-gray-100 dark:bg-gray-800 ${aspectRatioClasses[aspectRatio]} ${placeholderClassName}`}
    >
      {!isLoaded && !isError && (
        <div className="absolute inset-0 animate-pulse bg-gray-200 dark:bg-gray-700">
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
        </div>
      )}
      
      {isError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
          <div className="text-center text-gray-400">
            <svg 
              className="w-8 h-8 mx-auto mb-1" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
              />
            </svg>
            <span className="text-xs">Gambar tidak tersedia</span>
          </div>
        </div>
      )}
      
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        className={`${className} transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

// Avatar component with lazy loading
interface LazyAvatarProps {
  src?: string | null
  alt: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  fallback?: string
}

export function LazyAvatar({ 
  src, 
  alt, 
  size = 'md', 
  className = '',
  fallback 
}: LazyAvatarProps) {
  const [imageSrc, setImageSrc] = useState(src || fallback)
  const [hasError, setHasError] = useState(false)
  const { ref: inViewRef, inView } = useInView({
    threshold: 0,
    rootMargin: '50px 0px',
    triggerOnce: true
  })

  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl'
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div 
      ref={inViewRef}
      className={`relative rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 ${sizeClasses[size]} ${className}`}
    >
      {!hasError && inView && src ? (
        <img
          src={imageSrc}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => {
            setHasError(true)
            setImageSrc(fallback || '')
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-cyan-400 text-white font-medium">
          {alt ? getInitials(alt) : '?'}
        </div>
      )}
    </div>
  )
}

// Profile image component
interface ProfileImageProps {
  src?: string | null
  alt: string
  className?: string
  coverClassName?: string
}

export function ProfileImage({ src, alt, className = '', coverClassName = '' }: ProfileImageProps) {
  const [imageSrc, setImageSrc] = useState(src)
  const [isLoaded, setIsLoaded] = useState(false)
  const { ref: inViewRef, inView } = useInView({
    threshold: 0,
    rootMargin: '100px 0px',
    triggerOnce: true
  })

  return (
    <div ref={inViewRef} className={`relative ${coverClassName}`}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-300 dark:bg-gray-700 rounded-full" />
      )}
      
      {inView && (
        <img
          src={imageSrc || '/images/default-avatar.png'}
          alt={alt}
          className={`${className} transition-opacity duration-300 rounded-full ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setIsLoaded(true)}
          onError={() => setImageSrc('/images/default-avatar.png')}
        />
      )}
    </div>
  )
}

export default LazyImage
