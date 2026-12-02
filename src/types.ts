export type CategoryId =
  | 'heritage'
  | 'temples'
  | 'food'
  | 'markets'
  | 'nature'
  | 'trips'

export interface Category {
  id: CategoryId
  label: string
  short: string
  color: string
  icon: string
  blurb: string
}

export interface Place {
  id: string
  name: string
  localName: string
  area: string
  category: CategoryId
  lat: number
  lng: number
  image: string
  imageCredit: string
  imageLicense: string
  tagline: string
  description: string
  tip: string
  bestTime: string
  duration: string
  fee: string
  mustSee?: boolean
  tags: string[]
  article: string
}
