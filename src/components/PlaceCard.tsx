import type { CSSProperties } from 'react'
import type { Place } from '../types'
import { categoryById } from '../data/categories'
import { distanceFromCenter, formatDistance } from '../lib/geo'
import { BookmarkIcon, PinIcon } from './Icons'
import { PlaceImage } from './PlaceImage'

interface PlaceCardProps {
  place: Place
  selected: boolean
  saved: boolean
  onSelect: (id: string) => void
  onToggleSave: (id: string) => void
}

export function PlaceCard({ place, selected, saved, onSelect, onToggleSave }: PlaceCardProps) {
  const category = categoryById[place.category]

  return (
    <li className="place-item">
      <button
        type="button"
        className={`place-card${selected ? ' is-active' : ''}`}
        style={{ '--pin': category.color } as CSSProperties}
        onClick={() => onSelect(place.id)}
        aria-current={selected ? 'true' : undefined}
      >
        <div className="card-media">
          <PlaceImage place={place} className="card-img" />
          <span className="card-cat">{category.short}</span>
        </div>
        <div className="card-body">
          {place.mustSee && <span className="card-must">Must-see</span>}
          <h3 className="card-title">{place.name}</h3>
          <p className="card-tagline">{place.tagline}</p>
          <p className="card-meta">
            <PinIcon size={12} />
            <span>{place.area}</span>
            <span className="meta-sep" aria-hidden="true" />
            <span>{formatDistance(distanceFromCenter(place))}</span>
            <span className="meta-sep" aria-hidden="true" />
            <span>{place.duration}</span>
          </p>
        </div>
      </button>
      <button
        type="button"
        className={`card-save${saved ? ' is-saved' : ''}`}
        aria-label={saved ? `Remove ${place.name} from your list` : `Save ${place.name} to your list`}
        aria-pressed={saved}
        onClick={() => onToggleSave(place.id)}
      >
        <BookmarkIcon filled={saved} size={15} />
      </button>
    </li>
  )
}
