import { useRef, useState } from 'react'
import { ArtChoices, ArtGameHeader, ArtWorkbench, artButton } from '../common/ArtGameControls.jsx'
import { artViewControls, createIllusionStartingView, wrapArtRotation } from '../../../lib/artGames.js'

import useArtStepFocus from '../../../hooks/useArtStepFocus.js'
import './illusion-controls.css'

function ViewImage({ round, view, enlarged = false }) {
  const [x, y] = round.art.pivot ?? [.5, .5]
  return <img className={enlarged ? 'max-h-[70dvh] w-auto max-w-full' : 'max-h-[34dvh] w-auto max-w-full sm:max-h-[min(48dvh,28rem)]'}
    src={round.assets[0].src} alt={round.assets[0].alt} style={{
      transformOrigin: `${x * 100}% ${y * 100}%`,
      transform: `perspective(750px) rotateY(${-view.angle}deg) rotateX(${view.tiltX}deg) rotateY(${view.tiltY}deg) rotateZ(${view.rotation}deg) scale(${view.distance / 100})`,
    }} />
}

function IllusionZoom({ round, view, children }) {
  const dialog = useRef(null)
  return <>
    <button type="button" className={children ? "block w-full text-center focus-visible:outline-2 focus-visible:outline-cyan-200" : `${artButton} mt-2`} onClick={() => dialog.current?.showModal()}>{children ?? "Ingrandisci l’opera"}</button>
    <dialog ref={dialog} aria-label="Opera ingrandita" className="m-auto max-h-[92dvh] w-11/12 max-w-5xl rounded-2xl bg-slate-950 p-4 text-slate-100 backdrop:bg-slate-950/85">
      <div className="flex justify-end"><button type="button" className={artButton} onClick={() => dialog.current?.close()}>Chiudi</button></div>
      <div className="grid min-h-48 place-items-center overflow-hidden"><ViewImage round={round} view={view} enlarged /></div>
    </dialog>
  </>
}

function IllusionImage({ round, view }) {
  return <IllusionZoom round={round} view={view}>
    <span className="grid min-h-36 place-items-center overflow-hidden illusion-frame"><ViewImage round={round} view={view} /></span>
    <span className="mt-2 inline-block text-sm text-cyan-100">Ingrandisci l’opera</span>
  </IllusionZoom>
}

function ViewControl({ control, value, min, max, disabled, onChange }) {
  const { key: name, label, unit } = control
  const [entry, setEntry] = useState(null)
  const controlId = `illusion-${name}`
  const step = (direction) => onChange(Math.max(min, Math.min(max, value + direction)))

  function changeNumber(event) {
    const input = event.currentTarget
    setEntry(input.value)
    if (Number.isInteger(input.valueAsNumber) && input.validity.valid) onChange(input.valueAsNumber)
  }

  return <div className="illusion-control">
    <label htmlFor={controlId}>{label}</label>
    <div className="illusion-control-row">
      <button type="button" aria-label={`Riduci ${label.toLowerCase()}`}
        disabled={disabled || value <= min} onClick={() => step(-1)}>−</button>
      <input id={controlId} type="range" min={min} max={max} step="1" value={value}
        aria-valuetext={`${value}${unit} dalla vista iniziale`} disabled={disabled}
        onChange={(event) => onChange(Number(event.currentTarget.value))} />
      <button type="button" aria-label={`Aumenta ${label.toLowerCase()}`}
        disabled={disabled || value >= max} onClick={() => step(1)}>+</button>
      <div className="illusion-number">
        <input aria-label={`${label} rispetto alla vista iniziale`} type="number" min={min} max={max} step="1"
          value={entry ?? value} disabled={disabled} onChange={changeNumber} onBlur={() => setEntry(null)}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} />
        <span aria-hidden="true">{unit}</span>
      </div>
    </div>
  </div>
}

function CoveredIllusion({ round }) {
  const { area: [left, top, right, bottom], rotation } = round.art.observation
  return <figure className="illusion-covered">
    <img src={round.assets[0].src} alt="Dipinto con il dettaglio richiesto coperto"
      className={rotation === 180 ? 'rotate-180' : undefined} />
    <span aria-hidden="true" className="illusion-cover" style={{
      inset: `${top * 100}% ${(1 - right) * 100}% ${(1 - bottom) * 100}% ${left * 100}%`,
    }} />
  </figure>
}

export default function IllusionsChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const index = Math.min(draftAnswer.roundCursor ?? 0, challenge.rounds.length - 1)
  const round = challenge.rounds[index]
  const tools = draftAnswer.artTools?.[round.id] ?? {}
  const startingView = tools.initialView ?? createIllusionStartingView(round.id, () => .5)
  const view = tools.view ?? startingView
  const locked = draftAnswer.lockedRounds?.[round.id]
  const observation = round.art.observation
  const questioning = Boolean(tools.frozen || tools.discovery)
  const choice = tools.observationChoice ?? ''
  const heading = useArtStepFocus(`${round.id}-${locked ? 'confirmed' : questioning ? 'question' : 'explore'}`)

  function save(patch) {
    if (disabled || locked) return
    onDraftAnswerChange({ artTools: { ...draftAnswer.artTools, [round.id]: { ...tools, initialView: startingView, ...patch } } })
  }

  function confirm() {
    if (disabled || locked || !questioning || !observation.choices.some(({ id }) => id === choice)) return
    onDraftAnswerChange({ lockedRounds: { ...draftAnswer.lockedRounds, [round.id]: { answer: choice, visibleCount: 1 } } })
  }

  function renderControl(control) {
    const { key, bounds } = control
    const start = startingView[key]
    const rotation = key === 'rotation'
    // Keep the full circle accessible while placing zero at the starting pose.
    const delta = view[key] - start
    const value = rotation ? wrapArtRotation(delta + 180) - 180 : delta
    const [min, max] = rotation ? [-180, 179] : bounds.map((limit) => limit - start)
    return <ViewControl key={`${round.id}-${key}`} control={control} disabled={disabled} value={value} min={min} max={max}
      onChange={(offset) => {
        const absolute = start + offset
        save({ view: { ...view, [key]: rotation ? wrapArtRotation(absolute) : absolute } })
      }} />
  }

  return <section className="round-gallery-game illusion-room space-y-4 lg:space-y-3">
    <ArtGameHeader challenge={challenge} goal={`${challenge.minimumCorrectRounds}/${challenge.rounds.length} opere per superare la prova`} />
    <p ref={heading} tabIndex={-1} className="round-progress">
      Opera {index + 1} di {challenge.rounds.length}{questioning && !locked ? ' · Dettaglio coperto' : ''}
    </p>
    {locked ? <div className="round-submit-row">
      <p role="status">Risposta registrata</p>
      <button type="button" className="round-confirm" disabled={disabled} onClick={(event) => {
        if (index === challenge.rounds.length - 1) onSubmit(event)
        else onDraftAnswerChange({ roundCursor: index + 1 })
      }}>{index === challenge.rounds.length - 1 ? 'Concludi la prova' : 'Opera successiva'}</button>
    </div> : questioning ? <ArtWorkbench artwork={<CoveredIllusion round={round} />}>
      <ArtChoices name={round.id} label={observation.prompt} choices={observation.choices}
        value={choice} onChange={(observationChoice) => save({ observationChoice })} disabled={disabled} />
      <button type="button" className="round-confirm" disabled={disabled || !choice} onClick={confirm}>Conferma risposta</button>
    </ArtWorkbench> : <ArtWorkbench artwork={<IllusionImage round={round} view={view} />}>
      <p className="text-sm text-slate-200">Osserva con calma. Dopo aver bloccato la vista il dettaglio sarà coperto e potrai rispondere.</p>
      <div className="illusion-instrument">{artViewControls.slice(0, 3).map(renderControl)}</div>
      <details className="text-sm text-cyan-100">
        <summary className="min-h-11 cursor-pointer py-3">Regola l’inclinazione</summary>
        <div className="illusion-instrument">{artViewControls.slice(3).map(renderControl)}</div>
      </details>
      <div className="round-submit-row">
        <button type="button" className="round-confirm lg:!w-auto" disabled={disabled} onClick={() => save({ frozen: view })}>Blocca e vai alla domanda</button>
        <button type="button" className={artButton} disabled={disabled} onClick={() => save({ view: startingView })}>Torna alla vista iniziale</button>
      </div>
    </ArtWorkbench>}
  </section>
}
