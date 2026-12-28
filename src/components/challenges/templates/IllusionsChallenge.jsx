import { useState } from 'react'
import { ArtChoices, ArtGameHeader, artButton, artMarker } from '../common/ArtGameControls.jsx'
import { artPointFromEvent, artViewControls, initialArtView, isIllusionDiscovered, positionStyle } from '../../../lib/artGames.js'

function IllusionImage({ round, view }) {
  const [x, y] = round.art.pivot ?? [.5, .5]
  return <div className="grid min-h-56 place-items-center overflow-hidden rounded-xl bg-slate-950">
    <img className="max-h-[48dvh] w-auto max-w-full" src={round.assets[0].src} alt={round.assets[0].alt}
      style={{
        transformOrigin: `${x * 100}% ${y * 100}%`,
        transform: `perspective(750px) rotateY(${-view.angle}deg) rotateX(${view.tiltX}deg) rotateY(${view.tiltY}deg) rotateZ(${view.rotation}deg) scale(${view.distance / 100})`,
      }} />
  </div>
}

function IllusionDetails({ round, points, onChange, disabled }) {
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

  return <div className="space-y-2">
    <p>{round.art.second.prompt}</p>
    <button className="group relative mx-auto block w-fit max-w-full cursor-crosshair overflow-hidden rounded-xl"
      type="button" disabled={disabled} onClick={(event) => choose(event.detail === 0 ? cursor : artPointFromEvent(event))}
      onKeyDown={moveCursor} aria-label="Seleziona due particolari. Usa le frecce e premi Invio per segnare un punto.">
      <img className="max-h-[60dvh] w-auto max-w-full" src={round.assets[0].src} alt={round.assets[0].alt} />
      {points.map((point, index) => <span key={index} className={artMarker} style={positionStyle(point)}>{index + 1}</span>)}
      <span className={`${artMarker} hidden !size-4 group-focus-visible:grid`} style={positionStyle(cursor)}>+</span>
    </button>
    <div className="flex items-center gap-3">
      <p role="status">{points.length}/2 dettagli selezionati</p>
      <button className={artButton} type="button" disabled={disabled || !points.length} onClick={() => onChange([])}>Cancella i punti</button>
    </div>
  </div>
}

export default function IllusionsChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const index = Math.min(draftAnswer.roundCursor ?? 0, challenge.rounds.length - 1)
  const round = challenge.rounds[index]
  const tools = draftAnswer.artTools?.[round.id] ?? {}
  const view = tools.view ?? initialArtView
  const choices = round.choices
  const second = round.art.second
  const order = draftAnswer.roundChoiceOrders?.[round.id]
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
    if (isIllusionDiscovered(round, discovery)) {
      save({ discovery })
    } else if (tools.failedOnce) {
      finish(discovery)
    } else {
      save({ failedOnce: true, frozen: null, choice: '' })
    }
  }

  return <section className="space-y-5">
    <ArtGameHeader challenge={challenge} goal="4/6 punti per superare la prova" />
    <p className="round-progress">Opera {index + 1} di {challenge.rounds.length}</p>
    {locked ? <div className="round-submit-row">
      <p role="status">Risposta registrata</p>
      <button type="button" className="round-confirm" disabled={disabled} onClick={(event) => {
        if (index === challenge.rounds.length - 1) onSubmit(event)
        else onDraftAnswerChange({ roundCursor: index + 1 })
      }}>{index === challenge.rounds.length - 1 ? 'Concludi la prova' : 'Opera successiva'}</button>
    </div> : discovered ? <div className="space-y-4">
      {second.areas ? <IllusionDetails key={round.id} round={round} points={secondValue} onChange={(value) => save({ second: value })} disabled={disabled} />
        : <><IllusionImage round={round} view={initialArtView} />
          <ArtChoices name={`${round.id}-second`} label={second.prompt} choices={second.choices} order={order} value={secondValue}
            onChange={(value) => save({ second: value })} disabled={disabled} /></>}
      <button type="button" className="round-confirm" disabled={disabled || (second.areas ? secondValue.length !== 2 : !secondValue)}
        onClick={() => finish({ ...tools.discovery, second: secondValue })}>Conferma la seconda risposta</button>
    </div> : <>
      <IllusionImage round={round} view={tools.frozen ?? view} />
      {tools.frozen ? <>
        <ArtChoices name={round.id} label="Che cosa vedi?" choices={choices} order={order}
          value={tools.choice} disabled={disabled} onChange={(choice) => save({ choice })} />
        <button type="button" className="round-confirm" disabled={disabled || !tools.choice} onClick={confirmDiscovery}>Conferma la scoperta</button>
      </> : <>
        {tools.failedOnce && <p role="status" className="text-amber-100">Puoi modificare la vista e fare un secondo tentativo.</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          {artViewControls.map(({ key, label, unit, bounds }) => <label key={key} className="grid gap-1 text-sm text-cyan-100">
            <span>{label} · {view[key]}{unit}</span>
            <input type="range" min={bounds[0]} max={bounds[1]} value={view[key]} disabled={disabled}
              onChange={(event) => save({ view: { ...view, [key]: Number(event.target.value) } })} />
          </label>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={artButton} disabled={disabled} onClick={() => save({ view: initialArtView })}>Ripristina vista</button>
          <button type="button" className="round-confirm" disabled={disabled} onClick={() => save({ frozen: view })}>Ho trovato l’illusione</button>
        </div>
      </>}
    </>}
  </section>
}
