import { useEffect, useRef } from 'react'
import { ART_ROOM_TRIPS } from '../../lib/artRoomRewards'
import ArtPostcardsLink from './ArtPostcardsLink.jsx'

export default function ArtMapDialog({
  category, activeZoneIds, currentZoneId, interactionDisabled, prizeProgress, onSelectZone, onClose,
}) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const zones = category.mapHotspots.map((spot, index) => ({
    ...spot,
    number: String(index + 1).padStart(2, '0'),
    current: spot.id === currentZoneId,
    disabled: interactionDisabled || !activeZoneIds.includes(spot.id),
  }))

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="gallery-map-title"
      onCancel={onClose}
      className="m-auto max-h-[94dvh] w-[94vw] max-w-[clamp(46rem,calc(94dvh+17rem),72rem)] overflow-y-auto overscroll-contain border border-[#997643] bg-[#211b17] text-[#fff1cd] shadow-2xl backdrop:bg-stone-950/90"
    >
      <header className="sticky top-0 z-10 flex min-h-14 items-center justify-between gap-2 border-b border-[#997643] bg-[#211b17] px-4 sm:px-6">
        <h2 id="gallery-map-title" className="font-serif text-xl sm:text-2xl">Mappa della sala</h2>
        <button type="button" onClick={onClose} className="flex min-h-11 items-center gap-2 text-sm text-[#edc98e] hover:text-white">
          Chiudi <span aria-hidden="true" className="text-xl">×</span>
        </button>
      </header>

      <div className="grid md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start bg-[radial-gradient(ellipse,#614026,#140f0b)] p-3 sm:p-5">
          <div className="relative mx-auto aspect-square w-full max-w-[max(13rem,calc(94dvh-6.5rem))] md:sticky md:top-[4.75rem] outline-1 outline-offset-4 outline-[#bd9457]/70">
            <img className="block h-full w-full" src={category.mapImage} alt="Pianta della galleria attorno alla vasca ottagonale" />
            {zones.map((zone) => (
              <button
                key={zone.id}
                type="button"
                aria-label={zone.label}
                title={zone.label}
                aria-current={zone.current ? 'location' : undefined}
                disabled={zone.disabled}
                onClick={() => onSelectZone(zone.id)}
                style={{ left: `${zone.x + zone.width / 2}%`, top: `${zone.y + zone.height / 2}%` }}
                className={`absolute grid size-9 -translate-1/2 place-items-center rounded-full border border-[#f6dc9f] font-serif text-base font-bold shadow-[0_2px_8px_#000] outline-2 outline-black/60 transition-transform enabled:hover:scale-110 focus-visible:outline-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:grayscale sm:[@media(min-height:30rem)]:size-11 sm:text-lg ${zone.current
                  ? 'bg-[#fcdd94] text-[#571e14] ring-2 ring-[#ffecb8] ring-offset-2 ring-offset-[#7d291d]'
                  : 'bg-[#441912] text-[#fff2c6] disabled:bg-stone-700'}`}
              >
                {zone.number}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[linear-gradient(110deg,#ddc191,#fbf0d7_15%,#f2dfbb_90%,#e0c498)] px-5 pt-4 pb-2 text-[#382116] sm:px-6">
          <h3 className="pb-2 text-xs font-semibold tracking-[0.2em] text-[#813323] uppercase">Scegli una zona</h3>
          <ol className="border-y border-[#95682e]/50 divide-y divide-[#95682e]/30">
            {zones.map((zone) => (
              <li key={zone.id}>
                <button
                  type="button"
                  disabled={zone.disabled}
                  onClick={() => onSelectZone(zone.id)}
                  aria-current={zone.current ? 'location' : undefined}
                  className="flex min-h-11 w-full items-center gap-3 text-left font-serif text-lg enabled:hover:text-[#9b2319] enabled:hover:underline aria-current:font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="text-sm tabular-nums text-[#813323]">{zone.number}</span>
                  <span className="flex-1 py-1.5">
                    <span className="flex items-center justify-between gap-1">
                      {zone.label}
                      {zone.current && <span className="font-sans text-xs text-[#813323]">Sei qui</span>}
                    </span>
                    <span className="hidden font-sans text-xs font-normal text-[#674532] md:[@media(min-height:46rem)]:block">
                      {zone.description}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-[#762819]">
            <ArtPostcardsLink unlocked={prizeProgress?.some((prize) => prize.won)} />
            <a href="/arte-mito/crediti-audio.txt" target="_blank" rel="noreferrer" className="text-xs underline underline-offset-2 hover:decoration-2">Crediti audio</a>
          </div>
          {prizeProgress?.length ? (
            <details className="pb-2 text-sm">
              <summary className="cursor-pointer py-2">Soglie dei premi</summary>
              <ul className="space-y-1">
                {prizeProgress.map((result) => {
                  const trip = ART_ROOM_TRIPS.find(({ id }) => id === result.id)
                  return (
                    <li key={result.id}>
                      {trip?.theme} · {result.passed}/{result.total} prove · {result.won
                        ? `${trip?.city} conquistata`
                        : `soglia ${result.required}/${result.total}`}
                    </li>
                  )
                })}
              </ul>
            </details>
          ) : null}
        </div>
      </div>
    </dialog>
  )
}
