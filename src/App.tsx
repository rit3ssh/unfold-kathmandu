import { useCallback, useMemo, useState, type CSSProperties } from 'react'
import './App.css'
import { categories, categoryById } from './data/categories'
import { places } from './data/places'
import type { CategoryId } from './types'
import { AboutDialog } from './components/AboutDialog'
import { DetailPanel } from './components/DetailPanel'
import { MapView } from './components/MapView'
import { PlaceCard } from './components/PlaceCard'
import {
  BookmarkIcon,
  CategoryGlyph,
  CloseIcon,
  InfoIcon,
  SearchIcon,
  ShuffleIcon,
  StupaMark,
} from './components/Icons'
import { distanceFromCenter } from './lib/geo'
import { useSavedPlaces } from './lib/useSavedPlaces'

type Filter = 'all' | 'saved' | CategoryId

export default function App() {
  const { saved, toggle: toggleSave } = useSavedPlaces()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    return places.some((place) => place.id === id) ? id : null
  })
  const [aboutOpen, setAboutOpen] = useState(false)

  const normalized = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    const results = places.filter((place) => {
      const passesFilter =
        filter === 'all'
          ? true
          : filter === 'saved'
            ? saved.includes(place.id)
            : place.category === filter
      if (!passesFilter) return false
      if (!normalized) return true
      const haystack = [
        place.name,
        place.localName,
        place.area,
        place.tagline,
        place.description,
        place.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(normalized)
    })

    if (filter === 'all' && !normalized) {
      // Icons in curated order, then a walk outward from the old city.
      const icons = results.filter((place) => place.mustSee)
      const rest = results
        .filter((place) => !place.mustSee)
        .sort((a, b) => distanceFromCenter(a) - distanceFromCenter(b))
      return [...icons, ...rest]
    }
    return results
  }, [filter, normalized, saved])

  const counts = useMemo(() => {
    const totals = new Map<CategoryId, number>()
    for (const place of places) {
      totals.set(place.category, (totals.get(place.category) ?? 0) + 1)
    }
    return totals
  }, [])

  const selected = filtered.find((place) => place.id === selectedId) ?? null
  const selectedIndex = selected
    ? filtered.findIndex((place) => place.id === selected.id)
    : -1

  const selectPlace = useCallback((id: string) => {
    setSelectedId(id)
    history.replaceState(null, '', `#${id}`)
  }, [])

  const closePlace = useCallback(() => {
    setSelectedId(null)
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [])

  // Changing what is on screen also closes the open place, so the list and map
  // never disagree about what you are looking at.
  const chooseFilter = (next: Filter) => {
    setFilter(next)
    closePlace()
  }

  const changeQuery = (value: string) => {
    setQuery(value)
    closePlace()
  }

  const resetFilters = () => {
    setFilter('all')
    setQuery('')
    closePlace()
  }

  const surpriseMe = () => {
    if (!filtered.length) resetFilters()
    const pool = filtered.length ? filtered : places
    const pick = pool[Math.floor(Math.random() * pool.length)]
    selectPlace(pick.id)
  }

  const goPrev = () => {
    if (selectedIndex > 0) selectPlace(filtered[selectedIndex - 1].id)
  }
  const goNext = () => {
    if (selectedIndex < filtered.length - 1) selectPlace(filtered[selectedIndex + 1].id)
  }

  const activeFilterLabel =
    filter === 'saved'
      ? 'My list'
      : filter === 'all'
        ? 'All places'
        : categoryById[filter].label

  return (
    <div className="app">
      <div className="mobile-top">
        <span className="brand-mark">
          <StupaMark size={22} />
        </span>
        <div className="brand-text">
          <p className="brand-name">Unfold Kathmandu</p>
          <p className="brand-sub">काठमाडौं · a local’s map</p>
        </div>
        <button
          type="button"
          className="brand-about"
          onClick={() => setAboutOpen(true)}
          aria-label="About this guide"
        >
          <InfoIcon size={19} />
        </button>
      </div>

      <aside className="sidebar">
        <header className="brand">
          <span className="brand-mark">
            <StupaMark size={26} />
          </span>
          <div className="brand-text">
            <p className="brand-name">Unfold Kathmandu</p>
            <p className="brand-sub">काठमाडौं · a local’s map</p>
          </div>
          <button
            type="button"
            className="brand-about"
            onClick={() => setAboutOpen(true)}
            aria-label="About this guide"
          >
            <InfoIcon size={19} />
          </button>
        </header>

        <div className="hero">
          <h1>
            The city,
            <br />
            <em>place by place.</em>
          </h1>
          <p className="hero-lede">
            Temples, momo joints, old squares and ridge walks — {places.length} places
            across the Kathmandu Valley, pinned to one map.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={surpriseMe}>
              <ShuffleIcon size={16} /> Surprise me
            </button>
            <button
              type="button"
              className={`btn btn-ghost${filter === 'saved' ? ' is-on' : ''}`}
              aria-pressed={filter === 'saved'}
              onClick={() => chooseFilter(filter === 'saved' ? 'all' : 'saved')}
            >
              <BookmarkIcon size={15} filled={filter === 'saved'} /> My list
              {saved.length > 0 && <span className="btn-count">{saved.length}</span>}
            </button>
          </div>
        </div>

        <div className="search-row">
          <SearchIcon size={17} className="search-icon" />
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            placeholder="Search a place, area or food…"
            aria-label="Search places"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => changeQuery('')}
              aria-label="Clear search"
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>

        <nav className="chips" aria-label="Filter places by kind">
          <button
            type="button"
            className={`chip${filter === 'all' ? ' is-active' : ''}`}
            onClick={() => chooseFilter('all')}
            aria-pressed={filter === 'all'}
          >
            All
            <span className="chip-count">{places.length}</span>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`chip${filter === category.id ? ' is-active' : ''}`}
              style={{ '--chip': category.color } as CSSProperties}
              onClick={() => chooseFilter(category.id)}
              aria-pressed={filter === category.id}
            >
              <CategoryGlyph path={category.icon} size={14} />
              {category.short}
              <span className="chip-count">{counts.get(category.id) ?? 0}</span>
            </button>
          ))}
        </nav>

        <div className="list-head">
          <p>
            {filtered.length === 0
              ? 'No places'
              : `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'}`}
            {normalized ? ` for “${query.trim()}”` : ` · ${activeFilterLabel}`}
          </p>
          {(filter !== 'all' || normalized) && filtered.length > 0 && (
            <button type="button" className="list-reset" onClick={resetFilters}>
              Reset
            </button>
          )}
        </div>

        <div className="list-scroll">
          {filtered.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">
                {filter === 'saved' ? <BookmarkIcon size={22} /> : <SearchIcon size={22} />}
              </span>
              <p className="empty-title">
                {filter === 'saved' ? 'Your list is empty' : 'Nothing matches yet'}
              </p>
              <p className="empty-copy">
                {filter === 'saved'
                  ? 'Tap the bookmark on any place to build a shortlist for your trip.'
                  : 'Try a broader search — “temple”, “Bhaktapur”, “momo” — or another category.'}
              </p>
              <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                Show all {places.length} places
              </button>
            </div>
          ) : (
            <ul className="place-list">
              {filtered.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  selected={selected?.id === place.id}
                  saved={saved.includes(place.id)}
                  onSelect={selectPlace}
                  onToggleSave={toggleSave}
                />
              ))}
            </ul>
          )}

          <footer className="sidebar-foot">
            <p className="foot-note">
              Map © OpenStreetMap contributors · tiles by CARTO · photography via Wikimedia
              Commons.
            </p>
            <p className="foot-note">
              Entry fees and timings are indicative. Always confirm locally.
            </p>
            <button type="button" className="foot-link" onClick={() => setAboutOpen(true)}>
              About this guide
            </button>
          </footer>
        </div>
      </aside>

      <MapView
        places={filtered}
        selected={selected}
        fitKey={`${filter}|${normalized}`}
        fitEnabled={filter !== 'all' || normalized.length > 0}
        onSelect={selectPlace}
      />

      {selected && (
        <DetailPanel
          place={selected}
          index={selectedIndex}
          total={filtered.length}
          saved={saved.includes(selected.id)}
          onClose={closePlace}
          onPrev={goPrev}
          onNext={goNext}
          onToggleSave={toggleSave}
        />
      )}

      {aboutOpen && <AboutDialog onClose={() => setAboutOpen(false)} />}
    </div>
  )
}
