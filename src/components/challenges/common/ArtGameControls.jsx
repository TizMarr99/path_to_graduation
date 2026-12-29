export const artButton = 'min-h-11 rounded-xl border border-cyan-300/30 px-3 py-2 text-sm text-cyan-100 hover:border-cyan-200 aria-pressed:border-cyan-200 aria-pressed:bg-cyan-300/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:opacity-45'
export const artMarker = 'absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-amber-200 bg-slate-950/90 text-sm font-bold text-amber-100 sm:size-10'
export const artColumns = 'grid gap-4 @min-[40rem]:grid-cols-[minmax(0,1.55fr)_minmax(15rem,1fr)] @min-[40rem]:items-start @min-[40rem]:gap-5'

export function ArtWorkbench({ artwork, children }) {
  return <div className={artColumns}>
    <div className="min-w-0">{artwork}</div>
    <div className="@container min-w-0 space-y-4">{children}</div>
  </div>
}

export function ArtText({ label, value, onChange, disabled }) {
  return <label className="round-answer-label block">
    {label}
    <input className="round-text-input mt-2 !text-base" autoComplete="off" disabled={disabled}
      value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
  </label>
}

export function ArtChoices({ label, choices, order, name, value, onChange, disabled }) {
  const choiceById = new Map(choices.map((choice) => [choice.id, choice]))
  const ids = [...new Set([...(order ?? []), ...choiceById.keys()])].filter((id) => choiceById.has(id))
  return <fieldset disabled={disabled} className="round-options">
    <legend className="mb-2 font-semibold text-slate-100">{label}</legend>
    {ids.map((id) => <label key={id} className={`round-option ${id === value ? 'is-selected' : ''}`}>
      <input type="radio" name={name} checked={id === value} onChange={() => onChange(id)} />
      {choiceById.get(id).text}
    </label>)}
  </fieldset>
}

export function ArtGameHeader({ challenge, goal }) {
  return <header className="round-game-header">
    <div><h3 className="text-xl font-semibold text-white sm:text-2xl">{challenge.title}</h3>
      <p className="round-game-description">{challenge.prompt}</p>
    </div>
    {goal && <p className="round-goal text-sm text-cyan-100">{goal}</p>}
  </header>
}

export function ArtStepPicker({ entries, current, onSelect, isFilled, label }) {
  return <nav className="grid grid-flow-col auto-cols-fr gap-1.5 md:hidden" aria-label={`Scegli ${label.toLowerCase()}`}>
    {entries.map((entry, index) => {
      const filled = isFilled(entry)
      return <button key={entry.id} type="button" className={`${artButton} !px-1 ${filled ? 'border-cyan-300/65' : ''}`}
        aria-current={current === index ? 'step' : undefined} aria-pressed={current === index}
        aria-label={`${label} ${index + 1}, ${filled ? 'compilato' : 'da compilare'}`}
        onClick={() => onSelect(index)}>
        {index + 1}{filled && <span className="ml-0.5 text-xs" aria-hidden="true">✓</span>}
      </button>
    })}
  </nav>
}
