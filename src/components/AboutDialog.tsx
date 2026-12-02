import { useEffect } from 'react'
import { CloseIcon, StupaMark } from './Icons'

export function AboutDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <>
      <div className="detail-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="about" role="dialog" aria-modal="true" aria-labelledby="about-title">
        <button type="button" className="about-close" onClick={onClose} aria-label="Close about">
          <CloseIcon size={18} />
        </button>
        <span className="about-mark">
          <StupaMark size={34} />
        </span>
        <h2 id="about-title">About this guide</h2>
        <p className="about-lede">
          A small, opinionated map of the Kathmandu Valley — built for people who want to
          see the city properly, not tick off a list.
        </p>

        <h3>How places were chosen</h3>
        <p>
          Thirty-odd places across the valley: the three durbar squares, the great stupas,
          the old bazaars, a handful of good walks and the villages that are worth the
          detour. Coordinates were checked against OpenStreetMap and Wikidata; entry fees
          and timings are approximate, so confirm them locally before you set out.
        </p>

        <h3>Before you go</h3>
        <ul>
          <li>Temples are living places of worship — dress modestly and ask before photographing people or rituals.</li>
          <li>Carry small notes for entry fees and donations; few shrines take cards.</li>
          <li>Traffic is real. Group places by neighbourhood — this map makes the clusters obvious.</li>
          <li>The best light is early morning. The best mountains are October to December.</li>
        </ul>

        <h3>Credits</h3>
        <p>
          Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>{' '}
          contributors, tiles by <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>.
          Photography from Wikimedia Commons under the licences credited on each place.
          An independent, non-commercial project; not affiliated with any tourism board.
        </p>
      </div>
    </>
  )
}
