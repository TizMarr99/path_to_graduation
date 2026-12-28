import { ART_ROOM_ARTIFACT } from '../../lib/artRoomRewards'

export default function ArtPrizeReveal({ awards, isMusicEnabled }) {
  return (
    <div role="status" className="mt-4 space-y-3 rounded-xl border border-amber-300/45 bg-amber-300/10 p-4 text-amber-50">
      {awards.trips.map(({ id, title, description }) => (
        <div key={id}>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Viaggio conquistato</p>
          <p className="mt-1 text-lg font-semibold">{title}</p>
          <p className="mt-1 text-sm leading-6">{description}</p>
        </div>
      ))}
      {awards.artifactWon ? (
        <div className="flex items-center gap-3">
          <img alt="" className="size-16 shrink-0 object-contain" src={ART_ROOM_ARTIFACT.src} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">Sala superata</p>
            <p className="mt-1 text-lg font-semibold">Hai conquistato il {ART_ROOM_ARTIFACT.label}</p>
          </div>
          {isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/rintocco-arianna.mp3" /> : null}
        </div>
      ) : null}
    </div>
  )
}
