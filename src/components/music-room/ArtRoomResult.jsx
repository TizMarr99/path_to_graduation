import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ART_ROOM_ARTIFACT, ART_ROOM_TRIPS, hasArtRoomEmailAwards } from '../../lib/artRoomRewards'

export default function ArtRoomResult({ outcome, isMusicEnabled, playArtifactSound, onReview }) {
  const headingRef = useRef(null)
  const [playSound] = useState(playArtifactSound)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section aria-labelledby="art-room-result" className="mx-auto my-6 max-w-4xl rounded-[2rem] border border-amber-300/30 bg-stone-950/95 p-5 text-amber-50 shadow-2xl sm:p-9">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-amber-200">Arte, Mitologia e Letteratura</p>
        <h2 id="art-room-result" ref={headingRef} tabIndex={-1} className="font-serif text-3xl leading-tight sm:text-5xl">
          {outcome.artifactWon ? 'Hai rischiarato la galleria' : 'Hai concluso la visita'}
        </h2>
        <p className="text-stone-300">
          Hai superato <strong className="text-white">{outcome.passed} prove su {outcome.total}</strong>. Per ottenere il Filo di Arianna ne servono {outcome.required}.
        </p>
      </header>

      <ul className="mt-7 grid gap-3 sm:grid-cols-3" aria-label="Premi di viaggio">
        {ART_ROOM_TRIPS.map((trip) => {
          const result = outcome.prizes.find(({ id }) => id === trip.id)
          if (!result) return null
          return (
            <li key={trip.id} className={`rounded-2xl border p-4 ${result.won ? 'border-amber-300/45 bg-amber-200/10' : 'border-stone-700 bg-stone-900'}`}>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">{trip.theme}</p>
              <h3 className="mt-2 font-serif text-2xl text-white">{result.won ? trip.city : 'Meta da scoprire'}</h3>
              <p className="mt-2 text-sm text-stone-300">{result.passed}/{result.total} prove · soglia {result.required}/{result.total}</p>
              <p className="mt-3 text-sm leading-6 text-amber-50">{result.won ? trip.description : 'Soglia del premio non raggiunta.'}</p>
            </li>
          )
        })}
      </ul>

      {outcome.artifactWon ? (
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-red-300/30 bg-red-950/30 p-4 sm:gap-6">
          <img alt="Medaglione di bronzo avvolto da un filo rosso" className="size-24 shrink-0 object-contain sm:size-32" src={ART_ROOM_ARTIFACT.src} />
          <div>
            <p className="text-sm text-red-200">Artefatto della sala</p>
            <h3 className="mt-1 font-serif text-2xl text-white">{ART_ROOM_ARTIFACT.label}</h3>
            <p className="mt-2 text-sm leading-6 text-stone-300">{ART_ROOM_ARTIFACT.description}</p>
          </div>
          {playSound && isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/rintocco-arianna.mp3" /> : null}
        </div>
      ) : null}

      {hasArtRoomEmailAwards(outcome) ? <p className="mt-5 text-sm text-stone-300">Il riepilogo ti aspetta nella mail premio dopo il salvataggio.</p> : null}

      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/shadows" className="rounded-full bg-amber-200 px-5 py-3 text-sm font-semibold text-stone-950 hover:bg-amber-100">Torna alla Mostra</Link>
        {onReview ? <button type="button" className="rounded-full border border-stone-600 px-5 py-3 text-sm font-semibold hover:border-amber-200" onClick={onReview}>Rivedi le prove</button> : null}
      </div>
    </section>
  )
}
