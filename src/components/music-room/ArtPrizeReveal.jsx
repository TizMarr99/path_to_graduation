import { Link } from 'react-router-dom'
import { ART_POSTCARDS_PATH, ART_ROOM_ARTIFACT } from '../../lib/artRoomRewards'
import ArtPostcard from './ArtPostcard.jsx'

export default function ArtPrizeReveal({ awards, isMusicEnabled }) {
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-amber-300/45 bg-amber-300/10 p-3 text-amber-50 sm:p-4">
      {awards.trips.length ? (
        <p role="status" className="text-sm font-semibold text-amber-200">Hai conquistato {awards.trips.map(({ city }) => city).join(' e ')}.</p>
      ) : null}
      {awards.trips.map((trip) => <ArtPostcard key={trip.id} trip={trip} />)}
      {awards.artifactWon ? (
        <div className="flex items-center gap-3">
          <img alt="" className="size-16 shrink-0 object-contain" src={ART_ROOM_ARTIFACT.src} />
          <div role="status">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Sala superata</p>
            <p className="mt-1 text-lg font-semibold">Hai conquistato il {ART_ROOM_ARTIFACT.label}</p>
          </div>
          {isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/rintocco-arianna.mp3" /> : null}
        </div>
      ) : null}
      <Link to={ART_POSTCARDS_PATH} className="inline-flex min-h-10 items-center text-sm font-semibold text-amber-200 underline underline-offset-4 hover:text-white">Le tue mete</Link>
    </div>
  )
}
