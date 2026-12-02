import type { Category } from '../types'

export const categories: Category[] = [
  {
    id: 'heritage',
    label: 'Heritage & palaces',
    short: 'Heritage',
    color: '#b23a2e',
    icon: 'M12 3 3 8.5h18L12 3ZM6.5 8.5v9m5-9v9m5-9v9M3.5 17.5h17M2.5 20.5h19',
    blurb: 'Durbar squares, old palaces and the valley’s finest carved timber.',
  },
  {
    id: 'temples',
    label: 'Temples & stupas',
    short: 'Temples',
    color: '#a0660f',
    icon: 'M12 3.5a3 3 0 0 0-2.6 1.5h5.2A3 3 0 0 0 12 3.5ZM9 8h6l1 3.5H8L9 8Zm-2 6.5h10V18H7v-3.5ZM4 21h16',
    blurb: 'Prayer flags, butter lamps and shrines that have stood for centuries.',
  },
  {
    id: 'food',
    label: 'Food & cafés',
    short: 'Food',
    color: '#bc4568',
    icon: 'M5 8.5h10.5v4.5a5.25 5.25 0 0 1-5.25 5.25A5.25 5.25 0 0 1 5 13V8.5Zm10.5 0h2a2 2 0 0 1 0 4h-2M4 21h13',
    blurb: 'Momo joints, rooftop cafés and Newar kitchens worth the detour.',
  },
  {
    id: 'markets',
    label: 'Markets & crafts',
    short: 'Markets',
    color: '#6f5aa8',
    icon: 'M6 8.5h12L17 20H7L6 8.5Zm3 0V6.5a3 3 0 0 1 6 0v2M4 20h16',
    blurb: 'Spices, beads, pottery and workshops where things are still made by hand.',
  },
  {
    id: 'nature',
    label: 'Nature & views',
    short: 'Nature',
    color: '#34775f',
    icon: 'M2.5 19.5 9 8l4 6.2 2.2-3.2 6.3 8.5H2.5Zm13.2-12.2 1.6-2.8 1.7 2.8',
    blurb: 'Ridge walks, bird lakes and Himalayan sunrises inside the valley.',
  },
  {
    id: 'trips',
    label: 'Day trips',
    short: 'Day trips',
    color: '#2c6180',
    icon: 'M4.5 7.5A2.5 2.5 0 0 1 7 5h10a2.5 2.5 0 0 1 2.5 2.5V16h-15V7.5Zm0 8.5h15M7.5 19v-1.5m9 1.5v-1.5M8 9.5h8',
    blurb: 'Farming towns and hill stations that are an easy half-day away.',
  },
]

export const categoryById = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<Category['id'], Category>
