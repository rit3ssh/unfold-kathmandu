import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { MarkerClusterGroup, type MarkerCluster } from 'leaflet.markercluster'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Place } from '../types'
import { categoryById } from '../data/categories'
import { CompassIcon, FrameIcon, MinusIcon, PlusIcon, PinIcon } from './Icons'

const DEFAULT_CENTER: [number, number] = [27.7025, 85.3205]
const DEFAULT_ZOOM = 12.4
const FOCUS_ZOOM = 17
const DETAIL_PANEL_INSET = 452

const pinIcon = (place: Place, selected: boolean) => {
  const category = categoryById[place.category]
  return L.divIcon({
    className: 'map-pin-anchor',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div class="map-pin${selected ? ' is-selected' : ''}" style="--pin:${category.color}" role="img" aria-label="${place.name}, ${place.area}">
      <span class="map-pin-ring"></span>
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${category.icon}"/></svg>
    </div>`,
  })
}

const clusterIcon = (cluster: MarkerCluster) =>
  L.divIcon({
    className: 'cluster-anchor',
    iconSize: L.point(44, 44),
    iconAnchor: L.point(22, 22),
    html: `<div class="cluster-pin">${cluster.getChildCount()}</div>`,
  })

function MapBridge({
  selected,
  fitPlaces,
  fitKey,
  fitEnabled,
}: {
  selected: Place | null
  fitPlaces: Place[]
  fitKey: string
  fitEnabled: boolean
}) {
  const map = useMap()
  const selectedId = selected?.id

  useEffect(() => {
    if (!fitEnabled) {
      map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.7 })
      return
    }
    if (!fitPlaces.length) return
    const bounds = L.latLngBounds(fitPlaces.map((place) => [place.lat, place.lng]))
    map.flyToBounds(bounds, { padding: [56, 56], maxZoom: 14, duration: 0.7 })
    // fitKey intentionally drives this effect, not the array identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey])

  useEffect(() => {
    if (!selected) return
    const zoom = Math.max(map.getZoom(), FOCUS_ZOOM)
    // On desktop the detail panel covers the right of the map, so nudge the
    // centre east to keep the selected pin in the visible half.
    const inset = window.matchMedia('(min-width: 901px)').matches ? DETAIL_PANEL_INSET : 0
    const point = map.project([selected.lat, selected.lng], zoom).add([inset / 2, 0])
    map.flyTo(map.unproject(point, zoom), zoom, { duration: 0.8 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  return null
}

function ClusterLayer({
  places,
  selectedId,
  onSelect,
}: {
  places: Place[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const map = useMap()
  const groupRef = useRef<MarkerClusterGroup | null>(null)

  useEffect(() => {
    const group = new MarkerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 46,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: FOCUS_ZOOM,
      iconCreateFunction: clusterIcon,
    })
    groupRef.current = group
    // The plugin extends Layer at runtime but its generated types omit the
    // inheritance, so cast when handing it to the map.
    map.addLayer(group as unknown as L.Layer)
    return () => {
      map.removeLayer(group as unknown as L.Layer)
      groupRef.current = null
    }
  }, [map])

  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    group.clearLayers()
    group.addLayers(
      places.map((place) => {
        const marker = L.marker([place.lat, place.lng], {
          icon: pinIcon(place, selectedId === place.id),
          riseOnHover: true,
        })
        marker.bindTooltip(
          `<strong>${place.name}</strong><span>${place.area}</span>`,
          {
            direction: 'top',
            offset: [0, -19],
            opacity: 1,
            className: 'place-tooltip',
          },
        )
        marker.on('click', () => onSelect(place.id))
        return marker
      }),
    )
  }, [places, selectedId, onSelect])

  return null
}

function UserLocationLayer({ location }: { location: [number, number] | null }) {
  const map = useMap()
  const markerRef = useRef<L.Marker | null>(null)
  const circleRef = useRef<L.Circle | null>(null)

  useEffect(() => {
    if (markerRef.current) {
      map.removeLayer(markerRef.current)
      markerRef.current = null
    }
    if (circleRef.current) {
      map.removeLayer(circleRef.current)
      circleRef.current = null
    }
    if (!location) return
    const icon = L.divIcon({
      className: 'user-location-anchor',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      html: '<div class="user-location-dot"><span class="user-location-pulse"></span></div>',
    })
    const marker = L.marker(location, { icon, zIndexOffset: 1000 })
    const circle = L.circle(location, {
      radius: 60,
      color: '#2b6cb0',
      fillColor: '#2b6cb0',
      fillOpacity: 0.08,
      weight: 1,
    })
    marker.addTo(map)
    circle.addTo(map)
    markerRef.current = marker
    circleRef.current = circle
    return () => {
      map.removeLayer(marker)
      map.removeLayer(circle)
      markerRef.current = null
      circleRef.current = null
    }
  }, [location, map])

  return null
}

interface MapViewProps {
  places: Place[]
  selected: Place | null
  fitKey: string
  fitEnabled: boolean
  onSelect: (id: string) => void
}

export function MapView({ places, selected, fitKey, fitEnabled, onSelect }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null)
  const cartoKey = import.meta.env.VITE_CARTO_API_KEY as string | undefined
  const tileUrl = cartoKey
    ? `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`
    : `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
  const tileAttribution = cartoKey
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)

  const locateMe = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation is not supported by this browser.')
      return
    }
    setLocating(true)
    setLocationError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ]
        setUserLocation(next)
        setLocating(false)
        mapRef.current?.flyTo(next, 15, { duration: 0.9 })
      },
      (error) => {
        setLocating(false)
        setLocationError(error.message || 'Could not get your location.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  return (
    <div className="map-canvas">
      <MapContainer
        ref={mapRef}
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={10}
        maxZoom={18}
        zoomSnap={0.25}
        zoomControl={false}
        scrollWheelZoom
        className="map"
      >
        <TileLayer
          url={tileUrl}
          attribution={tileAttribution}
          subdomains={cartoKey ? 'abcd' : 'abc'}
          maxZoom={cartoKey ? 20 : 19}
        />
        <MapBridge
          selected={selected}
          fitPlaces={places}
          fitKey={fitKey}
          fitEnabled={fitEnabled}
        />
        <ClusterLayer
          places={places}
          selectedId={selected?.id ?? null}
          onSelect={onSelect}
        />
        <UserLocationLayer location={userLocation} />
      </MapContainer>

      <div className="map-badge">
        <CompassIcon size={15} />
        <span>Kathmandu Valley</span>
        <span className="map-badge-count">{places.length} places</span>
      </div>

      <div className="map-tools" role="group" aria-label="Map controls">
        <button
          type="button"
          className="map-tool"
          aria-label="Zoom in"
          onClick={() => mapRef.current?.zoomIn()}
        >
          <PlusIcon size={17} />
        </button>
        <button
          type="button"
          className="map-tool"
          aria-label="Zoom out"
          onClick={() => mapRef.current?.zoomOut()}
        >
          <MinusIcon size={17} />
        </button>
        <button
          type="button"
          className="map-tool"
          aria-label="Fit the valley in view"
          onClick={() =>
            mapRef.current?.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.7 })
          }
        >
          <FrameIcon size={17} />
        </button>
        <button
          type="button"
          className={`map-tool${locating ? ' is-locating' : ''}`}
          aria-label="Show my location"
          aria-pressed={userLocation !== null}
          onClick={locateMe}
          disabled={locating}
        >
          <PinIcon size={17} />
        </button>
      </div>
      {locationError && (
        <p className="map-location-error" role="status">
          {locationError}
        </p>
      )}

      {!selected && (
        <p className="map-hint">
          <span className="map-hint-dot" />
          Tap a marker to start exploring
        </p>
      )}
    </div>
  )
}
