import type { Place } from '../types'

/** Centre of the old city, used as the reference point for distances. */
export const VALLEY_CENTER = { lat: 27.7045, lng: 85.312 }

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export function distanceFromCenter(place: Place) {
  return distanceKm(VALLEY_CENTER.lat, VALLEY_CENTER.lng, place.lat, place.lng)
}

export function formatDistance(km: number) {
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} m`
  return `${km.toFixed(km < 10 ? 1 : 0)} km`
}

export function directionsUrl(place: Place) {
  return `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
}
