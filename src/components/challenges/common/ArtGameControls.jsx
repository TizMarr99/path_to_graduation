export const artButton = 'min-h-11 rounded-xl border border-cyan-300/30 px-3 py-2 text-sm text-cyan-100 hover:border-cyan-200 disabled:opacity-45'
export const artMarker = 'absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-amber-200 bg-slate-950/90 text-sm font-bold text-amber-100 sm:size-10'

export function ArtText({ label, value, onChange, disabled }) {
  return <label className="round-answer-label block">
    {label}
    <input className="round-text-input mt-2" autoComplete="off" disabled={disabled}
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
    {goal && <p className="max-w-56 text-sm text-cyan-100">{goal}</p>}
  </header>
}
