import { useEffect, useRef, type CSSProperties } from 'react'
import type { Place } from '../types'
import { categoryById } from '../data/categories'
import { directionsUrl, distanceFromCenter, formatDistance } from '../lib/geo'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkIcon,
  ClockIcon,
  CloseIcon,
  ExternalIcon,
  PinIcon,
  SparkleIcon,
  SunIcon,
  TicketIcon,
} from './Icons'
import { PlaceImage } from './PlaceImage'

interface DetailPanelProps {
  place: Place
  index: number
  total: number
  saved: boolean
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  onToggleSave: (id: string) => void
}

export function DetailPanel({
  place,
  index,
  total,
  saved,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
}: DetailPanelProps) {
  const category = categoryById[place.category]
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onNext()
      if (event.key === 'ArrowLeft') onPrev()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, onNext, onPrev])

  return (
    <>
      <div className="detail-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        style={{ '--pin': category.color } as CSSProperties}
      >
        <div className="detail-hero">
          <PlaceImage place={place} className="detail-img" eager />
          <span className="detail-shade" aria-hidden="true" />
          <button
            ref={closeRef}
            type="button"
            className="detail-close"
            onClick={onClose}
            aria-label="Close place details"
          >
            <CloseIcon size={18} />
          </button>
          <span className="detail-cat">{category.label}</span>
          <span className="detail-credit">
            {place.imageCredit} · {place.imageLicense}
          </span>
        </div>

        <div className="detail-body">
          <p className="detail-eyebrow">
            <PinIcon size={13} /> {place.area}
          </p>
          <h2 className="detail-title" id="detail-title">
            {place.name}
          </h2>
          <p className="detail-local" lang="ne">
            {place.localName}
          </p>
          <p className="detail-tagline">{place.tagline}</p>
          <p className="detail-desc">{place.description}</p>

          <div className="detail-tip">
            <p className="detail-tip-label">
              <SparkleIcon size={15} /> Local tip
            </p>
            <p>{place.tip}</p>
          </div>

          <dl className="facts">
            <div>
              <dt>
                <SunIcon size={14} /> Best time
              </dt>
              <dd>{place.bestTime}</dd>
            </div>
            <div>
              <dt>
                <ClockIcon size={14} /> Allow
              </dt>
              <dd>{place.duration}</dd>
            </div>
            <div>
              <dt>
                <TicketIcon size={14} /> Entry
              </dt>
              <dd>{place.fee}</dd>
            </div>
            <div>
              <dt>
                <PinIcon size={14} /> From the centre
              </dt>
              <dd>{formatDistance(distanceFromCenter(place))} away</dd>
            </div>
          </dl>

          <div className="detail-tags">
            {place.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="detail-actions">
            <button
              type="button"
              className={`btn btn-primary${saved ? ' is-saved' : ''}`}
              aria-pressed={saved}
              onClick={() => onToggleSave(place.id)}
            >
              <BookmarkIcon filled={saved} size={16} />
              {saved ? 'Saved to my list' : 'Save to my list'}
            </button>
            <a
              className="btn btn-ghost"
              href={directionsUrl(place)}
              target="_blank"
              rel="noreferrer"
            >
              <PinIcon size={16} /> Directions
            </a>
          </div>

          <a className="detail-source" href={place.article} target="_blank" rel="noreferrer">
            Read the history on Wikipedia <ExternalIcon size={14} />
          </a>

          <div className="detail-nav">
            <button type="button" onClick={onPrev} disabled={index <= 0}>
              <ArrowLeftIcon size={15} /> Previous
            </button>
            <span>
              {index + 1} / {total}
            </span>
            <button type="button" onClick={onNext} disabled={index >= total - 1}>
              Next <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
