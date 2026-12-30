import { useEffect, useRef, useState } from 'react'
import { ArtChoices, ArtGameHeader, ArtWorkbench, artButton, artMarker } from '../common/ArtGameControls.jsx'
import { artPointFromEvent, artViewControls, initialArtView, initialIllusionView, isIllusionDiscovered, positionStyle } from '../../../lib/artGames.js'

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
    <span className="grid min-h-36 place-items-center overflow-hidden rounded-xl bg-slate-950"><ViewImage round={round} view={view} /></span>
    <span className="mt-2 inline-block text-sm text-cyan-100">Ingrandisci l’opera</span>
  </IllusionZoom>
}

function ViewControl({ control, value, disabled, onChange }) {
  const { key: name, label, unit, bounds } = control
  const [text, setText] = useState(String(value))
  useEffect(() => { setText(String(value)) }, [value])
  function update(raw) {
    setText(raw)
    if (raw !== '' && raw !== '-' && Number.isFinite(Number(raw)) && Number(raw) >= bounds[0] && Number(raw) <= bounds[1]) onChange(Number(raw))
  }
  return <div className="min-w-0 text-sm text-cyan-100">
    <label htmlFor={`illusion-${name}`}>{label} ({unit})</label>
    <div className="flex items-center gap-2">
      <input aria-label={`${label}, cursore`} className="min-h-8 min-w-0 flex-1 accent-cyan-300" type="range" min={bounds[0]} max={bounds[1]}
        value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} />
      <input id={`illusion-${name}`} className="w-20 rounded-lg border border-slate-500 bg-slate-950 px-2 py-1 text-slate-100" type="number"
        min={bounds[0]} max={bounds[1]} step="1" value={text} disabled={disabled} onChange={(event) => update(event.target.value)}
        onBlur={() => { const number = Number(text); if (text !== '' && Number.isFinite(number)) { const clamped = Math.max(bounds[0], Math.min(bounds[1], number)); setText(String(clamped)); onChange(clamped) } else setText(String(value)) }} />
    </div>
  </div>
}

function IllusionDetails({ round, points, onChange, disabled, onConfirm }) {
  const [cursor, setCursor] = useState([.5, .5])

  function choose(point) {
    const near = points.findIndex(([x, y]) => Math.hypot(x - point[0], y - point[1]) < .033)
    if (near >= 0) onChange(points.filter((_, index) => index !== near))
    else onChange([...points.slice(-1), point])
  }

  function moveCursor(event) {
    const delta = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[event.key]
    if (!delta) return
    event.preventDefault()
    setCursor(cursor.map((axis, index) => Math.max(0, Math.min(1, axis + delta[index]))))
  }

  return <ArtWorkbench artwork={
    <button className="group relative mx-auto block w-fit max-w-full cursor-crosshair overflow-hidden rounded-xl"
      type="button" disabled={disabled} onClick={(event) => choose(event.detail === 0 ? cursor : artPointFromEvent(event))}
      onKeyDown={moveCursor} aria-label="Seleziona due particolari. Usa le frecce e premi Invio per segnare un punto.">
      <img className="max-h-[min(55dvh,30rem)] w-auto max-w-full" src={round.assets[0].src} alt={round.assets[0].alt} />
      {points.map((point, index) => <span key={index} className={`${artMarker} pointer-events-none`} style={positionStyle(point)}>{index + 1}</span>)}
      <span className={`${artMarker} pointer-events-none hidden !size-4 group-focus-visible:grid`} style={positionStyle(cursor)}>+</span>
    </button>}>
    <IllusionZoom round={round} view={initialArtView} />
    <p className="font-semibold text-slate-100">{round.art.second.prompt}</p>
    <div className="flex flex-wrap items-center gap-3">
      <p role="status">{points.length}/2 dettagli selezionati</p>
      <button className={artButton} type="button" disabled={disabled || !points.length} onClick={() => onChange([])}>Cancella i punti</button>
    </div>
    <div className="round-submit-row">
      <button type="button" className="round-confirm" disabled={disabled || points.length !== 2}
        onClick={onConfirm}>Conferma la seconda risposta</button>
    </div>
  </ArtWorkbench>
}

export default function IllusionsChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const index = Math.min(draftAnswer.roundCursor ?? 0, challenge.rounds.length - 1)
  const round = challenge.rounds[index]
  const tools = draftAnswer.artTools?.[round.id] ?? {}
  const view = tools.view ?? initialIllusionView
  const legacyChoices = round.art.legacyChoices ?? []
  const selectedLegacy = legacyChoices.find(({ id }) => id === tools.choice)
  const choices = selectedLegacy ? [...round.choices, selectedLegacy] : round.choices
  const second = round.art.second
  const storedOrder = draftAnswer.roundChoiceOrders?.[round.id]
  const order = storedOrder?.map((id) => legacyChoices.some((choice) => choice.id === id) ? `nuova-${id}` : id)
  const secondOrder = storedOrder?.map((id) => id.startsWith('nuova-') ? id.slice(6) : id)
  const locked = draftAnswer.lockedRounds?.[round.id]
  const secondValue = tools.second ?? (second.areas ? [] : '')
  const discovered = tools.discovery && isIllusionDiscovered(round, tools.discovery)

  function save(patch) {
    if (disabled || locked) return
    onDraftAnswerChange({ artTools: { ...draftAnswer.artTools, [round.id]: { ...tools, ...patch } } })
  }

  function finish(answer) {
    if (disabled || locked) return
    onDraftAnswerChange({ lockedRounds: { ...draftAnswer.lockedRounds, [round.id]: { answer, visibleCount: 1 } } })
  }

  function confirmDiscovery() {
    const discovery = { view: tools.frozen, choice: tools.choice }
    if (isIllusionDiscovered(round, discovery)) save({ discovery })
    else finish(discovery)
  }

  function renderControl(control) {
    return <ViewControl key={control.key} control={control} value={view[control.key]} disabled={disabled}
      onChange={(value) => save({ view: { ...view, [control.key]: value } })} />
  }

  function confirmSecond() {
    finish({ ...tools.discovery, second: secondValue })
  }

  return <section className="round-gallery-game space-y-4 lg:space-y-3">
    <ArtGameHeader challenge={challenge} goal="4/6 punti per superare la prova" />
    <p className="round-progress">Opera {index + 1} di {challenge.rounds.length}</p>
    <p className="text-sm text-slate-200">Per ogni opera: 1 punto se vista e figura sono corrette insieme; poi 1 punto per la seconda risposta. La conferma della scoperta è definitiva.</p>
    {locked ? <div className="round-submit-row">
      <p role="status">Risposta registrata</p>
      <button type="button" className="round-confirm" disabled={disabled} onClick={(event) => {
        if (index === challenge.rounds.length - 1) onSubmit(event)
        else onDraftAnswerChange({ roundCursor: index + 1 })
      }}>{index === challenge.rounds.length - 1 ? 'Concludi la prova' : 'Opera successiva'}</button>
    </div> : discovered && second.areas ? <IllusionDetails key={round.id} round={round} points={secondValue}
      onChange={(value) => save({ second: value })} onConfirm={confirmSecond} disabled={disabled} />
      : <ArtWorkbench artwork={<IllusionImage round={round} view={discovered ? initialArtView : tools.frozen ?? view} />}>
      {discovered ? <>
        <ArtChoices name={`${round.id}-second`} label={second.prompt} choices={second.choices} order={secondOrder} value={secondValue}
          onChange={(value) => save({ second: value })} disabled={disabled} />
        <button type="button" className="round-confirm" disabled={disabled || !secondValue}
          onClick={confirmSecond}>Conferma la seconda risposta</button>
      </> : tools.frozen ? <>
        <p className="text-sm text-cyan-100">Vista bloccata</p>
        <ArtChoices name={round.id} label={round.prompt} choices={choices} order={order}
          value={tools.choice} disabled={disabled} onChange={(choice) => save({ choice })} />
        <div className="round-submit-row">
          <button type="button" className="round-confirm" disabled={disabled || !tools.choice} onClick={confirmDiscovery}>Conferma vista e figura</button>
          <button type="button" className={artButton} disabled={disabled} onClick={() => save({ frozen: null })}>Modifica la vista</button>
        </div>
      </> : <>
        <p className="text-sm text-slate-200">Regola la vista, poi scegli la figura. Puoi usare i cursori oppure scrivere i valori e usare le frecce.</p>
        <div className="grid gap-3">{artViewControls.slice(0, 3).map(renderControl)}</div>
        <details className="text-sm text-cyan-100">
          <summary className="min-h-11 cursor-pointer py-3">Regola l’inclinazione</summary>
          <div className="grid grid-cols-2 gap-3">{artViewControls.slice(3).map(renderControl)}</div>
        </details>
        <div className="round-submit-row">
          <button type="button" className="round-confirm lg:!w-auto" disabled={disabled} onClick={() => save({ frozen: view })}>Scegli la figura</button>
          <button type="button" className={artButton} disabled={disabled} onClick={() => save({ view: initialIllusionView })}>Ripristina vista</button>
        </div>
      </>}
    </ArtWorkbench>}
  </section>
}
