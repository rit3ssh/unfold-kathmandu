import { useState, type CSSProperties } from 'react'
import type { Place } from '../types'
import { categoryById } from '../data/categories'
import { CategoryGlyph } from './Icons'

export function PlaceImage({
  place,
  className = '',
  eager = false,
}: {
  place: Place
  className?: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const category = categoryById[place.category]

  if (failed) {
    return (
      <div
        className={`img-fallback ${className}`}
        style={{ '--pin': category.color } as CSSProperties}
        aria-hidden="true"
      >
        <CategoryGlyph path={category.icon} size={26} />
      </div>
    )
  }

  return (
    <img
      className={className}
      src={place.image}
      alt={`${place.name}, Kathmandu`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
