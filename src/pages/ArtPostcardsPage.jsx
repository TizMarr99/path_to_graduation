import { Link } from 'react-router-dom'
import ArtPostcard from '../components/music-room/ArtPostcard.jsx'
import { usePlayerState } from '../hooks/usePlayerState'
import { ART_ROOM_ID, getArtRoomAwards } from '../lib/artRoomRewards'
import { getArtRoomProgress } from '../lib/artRoomProgress'

export default function ArtPostcardsPage() {
  const { playerState } = usePlayerState()
  const { trips } = getArtRoomAwards(getArtRoomProgress(playerState.roomProgress, playerState.activeSession))
  const canVisitRoom = playerState.unlockedCategoryIds.includes(ART_ROOM_ID)

  return (
    <section className="mx-auto max-w-6xl pb-24" aria-labelledby="art-postcards-heading">
      <header className="mb-7 border-b border-amber-300/25 pb-5">
        <h1 id="art-postcards-heading" className="font-serif text-4xl text-amber-50 sm:text-5xl">Le tue mete</h1>
        <p className="mt-2 text-stone-300">Le cartoline dei viaggi conquistati nella Sala dell’Arte, della Mitologia e della Letteratura.</p>
      </header>

      {trips.length ? (
        <ul className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => <li key={trip.id}><ArtPostcard trip={trip} /></li>)}
        </ul>
      ) : <p className="text-amber-50">La prima cartolina apparirà qui quando raggiungerai la soglia di una materia.</p>}

      <div className="mt-7 flex flex-wrap gap-3">
        {canVisitRoom ? <Link className="rounded-full bg-amber-200 px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-100" to={`/play/${ART_ROOM_ID}`}>Torna alla Galleria</Link> : null}
        <Link className="rounded-full border border-stone-600 px-5 py-3 text-sm font-semibold text-stone-100 hover:border-amber-200" to="/shadows">Sala delle Ombre</Link>
      </div>
    </section>
  )
}
