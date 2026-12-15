
import { useState } from 'react'

import { ImageIcon } from 'lucide-react'

import { cn } from '../../../utils/cn'

export default function ProjectThumbnail({
  src,
  title,
  className,
}) {
  const [failedSrc, setFailedSrc] =
    useState(null)

  const showImage =
    Boolean(src) && failedSrc !== src

  return (
    <div
      className={cn(
        'relative flex h-12 w-16 shrink-0',
        'items-center justify-center',
        'overflow-hidden rounded-control',
        'border border-white/70 bg-white/40',
        className
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={`${title} cover`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <ImageIcon
          size={20}
          className="text-secondary"
          aria-hidden="true"
        />
      )}
    </div>
  )
}
