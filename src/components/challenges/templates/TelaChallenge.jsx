import { useEffect, useRef, useState } from 'react'
import { assignArtSlot, canSubmitArtGame, isArtText, isTelaCorrect, telaStripOrder } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'
import TelaWeft from './TelaWeft.jsx'
import TelaMap from './TelaMap.jsx'
import './TelaChallenge.css'

const shuttle = '/arte-mito/le-storie/tela/navetta.webp'

function play(ref) {
  if (!ref.current) return
  ref.current.currentTime = 0
  ref.current.volume = 0.45
  ref.current.play().catch(() => {})
}

function Scene({ round }) {
  const closeup = useRef(null)
  const asset = round.assets[0]
  // Decode the two possible outcomes during inspection, before the shuttle starts.
  useEffect(() => {
    const layers = ['completa', ['morti', 'stretto'].includes(round.id) ? 'memoria' : 'disfatta']
    for (const layer of layers) {
      const image = new Image()
      image.src = '/arte-mito/le-storie/tela/' + layer + '.webp'
      image.decode().catch(() => {})
    }
  }, [round.id])
  return <div className="loom-picture">
    <button className="loom-inspect" type="button" aria-label="Osserva il ricamo da vicino"
      onClick={() => closeup.current.showModal()}>
      <img key={round.id} src={asset.src} alt={asset.alt} fetchPriority="high" />
      <span aria-hidden="true">⌕</span>
    </button>
    <dialog className="loom-closeup" ref={closeup} aria-label="Dettaglio del ricamo">
      <div tabIndex={0}><img src={asset.src} alt={asset.alt} /></div>
      <button type="button" onClick={() => closeup.current.close()}>Chiudi ×</button>
    </dialog>
  </div>
}

function Shuttle({ weave, disabled, label = 'Tessi' }) {
  const grip = useRef(null)

  function move(event) {
    if (grip.current?.id !== event.pointerId) return
    const delta = Math.min(90, Math.max(-90, event.clientX - grip.current.x))
    event.currentTarget.style.setProperty('--draw', delta + 'px')
  }

  function release(event) {
    if (grip.current?.id !== event.pointerId) return
    const distance = Math.abs(event.clientX - grip.current.x)
    grip.current = null
    event.currentTarget.style.removeProperty('--draw')
    if (event.type === 'pointerup' && distance >= 42) weave()
  }

  return <button className="loom-shuttle" type="button" onClick={weave} disabled={disabled}
    onPointerDown={(event) => {
      if (!event.isPrimary || event.button !== 0 || disabled) return
      grip.current = { id: event.pointerId, x: event.clientX }
      event.currentTarget.setPointerCapture(event.pointerId)
    }}
    onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <img src={shuttle} alt="" draggable="false" />
    <span>{label}</span>
  </button>
}

export default function TelaChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled, isMusicEnabled }) {
  const slots = draftAnswer.orderedItemIds?.length === challenge.rounds.length
    ? draftAnswer.orderedItemIds : challenge.rounds.map(() => '')
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const byId = (id) => challenge.rounds.find((item) => item.id === id)
  const rounds = telaStripOrder.map(byId)
  const mapRounds = [...new Set([...(draftAnswer.artPieceOrder ?? []).map(byId).filter(Boolean), ...rounds])]
  const round = byId(draftAnswer.telaSceneId) ?? rounds[0]
  const revealed = draftAnswer.telaRevealed ?? (slots.some(Boolean) || !!draftAnswer.telaMapOpen)
  // Older saves on the map had already answered all six questions.
  const locked = draftAnswer.telaLockedIds ?? (revealed ? rounds.filter((r) => isArtText(answers[r.id])).map((r) => r.id) : [])
  const completed = rounds.every((item) => locked.includes(item.id))
  const routeOpen = completed && (draftAnswer.telaMapOpen ?? slots.some(Boolean))
  const dusk = completed && !!draftAnswer.telaDusk
  const overview = draftAnswer.telaOverview ?? !draftAnswer.telaSceneId
  const fixed = locked.includes(round.id)
  const correct = fixed && isTelaCorrect(round, answers[round.id])
  const score = rounds.filter((r) => locked.includes(r.id) && isTelaCorrect(r, answers[r.id])).length
  const heading = useArtStepFocus(routeOpen ? 'route' : overview ? 'loom' : round.id)
  const [motion, setMotion] = useState('')
  const [duration, setDuration] = useState(0)
  const timer = useRef(null)
  const beat = useRef(null)
  const pull = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (motion !== 'weave' || !isMusicEnabled) return
    const pulses = [0.25, 0.5, 0.75].filter((t) => correct || t <= 0.5)
      .map((t) => setTimeout(() => play(!correct && t === 0.5 ? pull : beat), duration * t))
    return () => pulses.forEach(clearTimeout)
  }, [motion, duration, correct, isMusicEnabled])

  function update(patch) {
    onDraftAnswerChange({ telaLockedIds: locked, telaRevealed: revealed, ...patch })
  }

  function showMap() {
    update({ telaMapOpen: true, telaOverview: true, telaDusk: false, telaRevealed: true })
  }

  function animate(action) {
    if (timer.current || disabled) return
    const weaving = action === 'weave'
    if (weaving && (fixed || !isArtText(answers[round.id]))) return
    if (weaving) update({ telaOverview: true, telaLockedIds: [...locked, round.id] })
    const small = window.matchMedia('(max-width: 650px)').matches
    const ms = weaving ? (small ? 1950 : 3900) : (small ? 3100 : 5700)
    play(weaving ? beat : pull)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!weaving) showMap()
      return
    }
    setDuration(ms)
    setMotion(action)
    timer.current = setTimeout(() => {
      timer.current = null
      setMotion('')
      if (!weaving) showMap()
    }, ms)
  }

  function skip() {
    clearTimeout(timer.current)
    beat.current?.pause()
    pull.current?.pause()
    timer.current = null
    if (motion === 'pull') showMap()
    setMotion('')
  }

  function place(index, id) {
    if (disabled) return
    const orderedItemIds = id ? assignArtSlot(slots, index, id) : slots.map((slot, i) => i === index ? '' : slot)
    update({ orderedItemIds, telaMapOpen: true })
    play(beat)
  }

  return <section className="loom" data-motion={motion} data-night={routeOpen || dusk}>
    {isMusicEnabled && <>
      <audio ref={beat} preload="auto" src="/arte-mito/audio/tela-navetta.mp3" />
      <audio ref={pull} preload="auto" src="/arte-mito/audio/tela-ordito.mp3" />
    </>}
    <header>
      <h3 ref={heading} tabIndex={-1}>{routeOpen ? 'Il viaggio verso Itaca' : challenge.title}</h3>
      <details><summary>Come si gioca</summary>
        <p>{challenge.prompt} Scegli una striscia. Tocca o trascina la navetta per confermare la risposta. Potrai rivederla e modificare la rotta fino alla fine.
          Servono almeno 4 punti per i ricami e 4 per la rotta.</p>
      </details>
    </header>
    {routeOpen ? <div className="loom-night">
      <TelaMap rounds={mapRounds} answers={answers} slots={slots.map(byId)} onAssign={place} disabled={disabled} />
      <footer>
        <button type="button" disabled={disabled} onClick={() => update({ telaMapOpen: false, telaOverview: true })}>↶ Torna al telaio</button>
        <span role="status">{slots.filter(Boolean).length}/6 tappe</span>
        <button className="loom-submit" type="button" onClick={onSubmit}
          disabled={disabled || !canSubmitArtGame(challenge, draftAnswer)}>Conferma viaggio</button>
      </footer>
    </div> : overview ? <>
      <TelaWeft {...{ rounds, answers, locked, disabled, motion, duration, dusk }} active={round}
        open={(id) => update({ telaSceneId: id, telaOverview: false, telaMapOpen: false })} />
      <div className="weft-foot">
        <div role="status">
          {motion ? <p>{motion === 'weave' ? 'La navetta attraversa l’ordito…' : 'Il mare riaffiora sotto la lana.'}</p>
            : dusk ? <p>Di notte, alla luce delle fiaccole, Penelope disfaceva la tela.</p>
              : fixed ? <p>{correct ? 'Il ricamo è completo.' : 'Il filo si è sciolto. La risposta era'} <em>{round.acceptedAnswers[0]}</em></p>
                : <p>Scegli una striscia per osservare il ricamo.</p>}
          {!motion && !dusk && <small>{locked.length} di 6 · {score} ricami riusciti · Ne servono 4</small>}
        </div>
        {motion ? <button type="button" onClick={skip}>Salta animazione</button>
          : completed && (dusk ? <Shuttle label="Sfila il filo" weave={() => animate('pull')} disabled={disabled} />
            : <button className="weft-next" type="button" disabled={disabled}
                onClick={() => revealed ? showMap() : update({ telaDusk: true })}>
                {revealed ? 'Riapri la mappa' : 'Attendi la notte'}</button>)}
      </div>
    </> : <div className="loom-day">
      <Scene round={round} />
      <div className="loom-text">
        <button type="button" disabled={disabled} onClick={() => update({ telaOverview: true })}>↶ Torna al telaio</button>
        {fixed ? <div className="weft-review">
          <p>{round.prompt}</p>
          <div>Hai risposto «{answers[round.id]}». {correct ? 'Risposta esatta.' : 'Risposta corretta · ' + round.acceptedAnswers[0]}</div>
        </div> : <>
          <label>{round.prompt}
            <input type="text" autoComplete="off" disabled={disabled}
              value={answers[round.id] ?? ''} placeholder="Scrivi la risposta"
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  animate('weave')
                }
              }}
              onChange={(event) => update({ multiRoundAnswers: { ...answers, [round.id]: event.target.value } })} />
          </label>
          <Shuttle weave={() => animate('weave')} disabled={disabled || !isArtText(answers[round.id])} />
          <small>Tessi per confermare. La risposta sarà definitiva.</small>
        </>}
      </div>
    </div>}
  </section>
}

export function TelaSolution({ challenge, passed, fresh, submittedOrder, isMusicEnabled }) {
  const [unwoven, setUnwoven] = useState(!fresh || !submittedOrder?.length)
  useEffect(() => {
    if (unwoven) return
    const timer = setTimeout(() => setUnwoven(true), 650)
    return () => clearTimeout(timer)
  }, [unwoven])
  return <section className="mt-4 space-y-3">
    <div className="mx-auto lg:max-w-[min(100%,60dvh)]">
      <TelaMap rounds={challenge.rounds} slots={challenge.correctOrder.map((id, index) =>
        unwoven || id === submittedOrder[index] ? challenge.rounds.find((entry) => entry.id === id) : null)}
        arrived={unwoven && passed} />
    </div>
    {unwoven && passed && fresh && isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/scafo-ulisse.mp3" /> : null}
    <details className="text-sm text-amber-100">
      <summary className="min-h-11 cursor-pointer py-3">Rivedi i sei frammenti</summary>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {challenge.correctOrder.map((id, index) => {
          const round = challenge.rounds.find((entry) => entry.id === id)
          return <li key={id} className="text-sm">
            <img src={round.assets[0].src} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-lg object-contain" />
            {index + 1}. {round.solutionLabel}
          </li>
        })}
      </ol>
    </details>
  </section>
}
