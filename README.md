# Unfold Kathmandu

An interactive map of the Kathmandu Valley: 34 places worth seeing, from the three
durbar squares and the great stupas to momo lanes, spice bazaars, ridge walks and easy
day trips.

Built with Vite, React, TypeScript and Leaflet. Map tiles by CARTO, data ©
OpenStreetMap contributors, photography from Wikimedia Commons (credited per place).

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm run lint
```

## What's inside

- **Map-first explorer** — 34 custom pins coloured by category, clustered where they
  overlap, with tooltips, fly-to and fit-to-results. The map stays in sync with the list
  and the category filters.
- **Search and filters** — free-text search across names, areas, descriptions and tags,
  six categories, plus a personal shortlist.
- **Place details** — photo, Nepali name, description, a local tip, best time, time
  needed, entry fee, distance from the centre, tags and a directions link.
- **Shareable links** — opening a place updates the URL (`/#boudhanath`), so a link can
  point straight at one spot.
- **Saved places** — stored in `localStorage`; no account, no server.
- **Responsive** — a sidebar layout on desktop, map-then-list on phones.

## Structure

```
src/
  data/places.ts        curated dataset (coordinates, fees, tips, photos)
  data/categories.ts    the six categories, colours and icons
  components/           map, cards, detail panel, about dialog
  lib/geo.ts            distance and directions helpers
  lib/useSavedPlaces.ts shortlist persistence
```

## Adding a place

Append an object to `src/data/places.ts`:

```ts
{
  id: 'my-place',            // used in URLs (#my-place)
  name: 'My Place',
  localName: 'मेरो ठाउँ',
  area: 'Neighbourhood',
  category: 'temples',       // heritage | temples | food | markets | nature | trips
  lat: 27.7,
  lng: 85.3,
  image: 'https://…',        // optional: broken images fall back to a colour tile
  imageCredit: 'Photographer / Wikimedia Commons',
  imageLicense: 'CC BY-SA 4.0',
  tagline: 'One line that sells the place',
  description: 'Two or three sentences of context.',
  tip: 'Something only a local would tell you.',
  bestTime: 'Early morning',
  duration: '1–2 hrs',
  fee: 'Free',
  mustSee: true,             // optional, sorted to the top of "All places"
  tags: ['Temple', 'Views'],
  article: 'https://en.wikipedia.org/wiki/…',
}
```

## Notes

- Coordinates were cross-checked against OpenStreetMap, Wikidata and Wikipedia.
- Entry fees and opening hours change often — the app labels them as indicative.
- The site is a static front end: no backend, no tracking. Map tiles use CARTO, which now requires a free API key (see `.env.example`); without one the map falls back to OpenStreetMap tiles.
