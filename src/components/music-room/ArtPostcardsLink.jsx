import { useId } from 'react'
import { Link } from 'react-router-dom'
import { ART_POSTCARDS_PATH } from '../../lib/artRoomRewards'

export default function ArtPostcardsLink({ unlocked }) {
  const hintId = useId()
  const label = (
    <>
      <svg aria-hidden="true" viewBox="0 0 24 18" width="21" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M1 1h22v16H1zM1 1l11 9L23 1M9 8l-8 9M15 8l8 9" />
      </svg>
      Le tue mete
    </>
  )
  if (unlocked) {
    return (
      <Link to={ART_POSTCARDS_PATH} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 hover:decoration-2">
        {label}
      </Link>
    )
  }

  return (
    <button type="button" aria-disabled="true" aria-describedby={hintId} aria-label="Le tue mete"
      className="group relative inline-flex min-h-11 cursor-not-allowed items-center gap-2 font-semibold">
      <span className="inline-flex items-center gap-2 opacity-70">{label}</span>
      <span role="tooltip" id={hintId} className="invisible absolute bottom-full left-0 z-10 w-48 bg-stone-950 px-3 py-2 text-left text-sm font-normal text-amber-50 shadow-lg group-hover:visible group-focus:visible">
        Conquista almeno una meta per aprire la raccolta.
      </span>
    </button>
  )
}
