import { useId, useState } from 'react'

export default function ArtPostcard({ trip }) {
  const [back, setBack] = useState(false)
  const faceId = useId()
  const { caption, image, accent, note } = trip.postcard

  return (
    <article style={{ '--postcard-accent': accent }} className="w-full max-w-[31rem] self-start rounded-sm border border-[#d6b384] bg-[#f7ead0] p-2 text-[#31251d] shadow-[0_8px_24px_#0005]">
      <div id={faceId} className="border border-[#b89260]/50">
        {back ? (
          <div className="relative grid min-h-48 grid-cols-[minmax(0,1fr)_4.7rem] gap-3 bg-[repeating-linear-gradient(0deg,#f9eed9,#f9eed9_22px,#efdfc4_23px)] px-3 py-4 sm:grid-cols-[minmax(0,1fr)_5.3rem] sm:px-4">
            <div className="min-w-0 pr-2 font-serif">
              <p className="mb-2 text-sm italic text-[var(--postcard-accent)]">Cara Francesca,</p>
              <p className="text-[0.94rem] italic leading-relaxed sm:text-base">{note}</p>
            </div>
            <div className="flex min-w-0 flex-col items-center border-l border-[#ad8456]/60 pl-2">
              <div aria-hidden="true" className="rotate-6 border border-dashed border-[var(--postcard-accent)] bg-[#fff9e8] p-1 shadow-sm">
                <img alt="" className="h-10 w-12 object-cover" src={image} />
              </div>
              <div className="mt-auto w-full space-y-1 pt-3 text-center">
                <p className="border-b border-[#a17d50]/40 pb-1 text-[0.62rem] uppercase tracking-widest text-[#725635]">Destinazione</p>
                <p className="border-b border-[#a17d50]/40 pb-1 font-serif text-sm font-bold text-[var(--postcard-accent)]">{trip.city}</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <img className="block aspect-[3/2] w-full object-cover" src={image} alt={`Veduta illustrata di ${trip.city}`} width="900" height="600" />
            <div className="border-t border-[#b89260]/50 px-3 py-3">
              <p className="font-serif text-2xl font-bold leading-none text-[var(--postcard-accent)]">{trip.city}</p>
              <h3 className="mt-1 font-serif text-base leading-tight">{caption}</h3>
            </div>
          </>
        )}
      </div>
      <button
        aria-controls={faceId}
        aria-label={back ? `Mostra il fronte della cartolina di ${trip.city}` : `Gira la cartolina di ${trip.city}`}
        className="mt-2 min-h-10 w-full rounded-sm border border-[var(--postcard-accent)]/45 px-2 py-1 text-sm font-semibold text-[var(--postcard-accent)] hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--postcard-accent)]"
        onClick={() => setBack((face) => !face)}
        type="button"
      >
        {back ? 'Torna al fronte' : 'Gira la cartolina'}
      </button>
    </article>
  )
}
