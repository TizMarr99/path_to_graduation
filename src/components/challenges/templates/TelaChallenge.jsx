import { useEffect, useRef, useState } from 'react'
import { assignArtSlot, canSubmitArtGame, isArtText } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'
import TelaMap from './TelaMap.jsx'
import './TelaChallenge.css'

const shuttle = '/arte-mito/le-storie/tela/navetta.webp'

function play(ref) {
  if (!ref.current) return
  ref.current.currentTime = 0
  ref.current.volume = 0.45
  ref.current.play().catch(() => {})
}

function Scene({ round, rounds, answers, changeScene, busy, disabled }) {
  const closeup = useRef(null)
  const asset = round.assets[0]
  return <div className="loom-picture">
    <button className="loom-inspect" type="button" aria-label="Osserva il ricamo da vicino"
      onClick={() => closeup.current.showModal()}>
      <img key={round.id} src={asset.src} alt={asset.alt} fetchPriority="high" />
      <span aria-hidden="true">⌕</span>
    </button>
    {busy && <img className="loom-flight" src={shuttle} alt="" />}
    <nav aria-label="Scegli un ricamo" className="loom-weights">
      {rounds.map((item, index) => {
        const filled = isArtText(answers[item.id])
        return <button key={item.id} type="button" disabled={disabled || busy}
          aria-current={round === item ? 'step' : undefined}
          aria-label={`Ricamo ${index + 1}, ${filled ? 'compilato' : 'da compilare'}`}
          onClick={() => changeScene(item.id)}>
          <span>{index + 1}{filled && <sup>✓</sup>}</span>
        </button>
      })}
    </nav>
    <dialog className="loom-closeup" ref={closeup} aria-label="Dettaglio del ricamo">
      <div tabIndex={0}><img src={asset.src} alt={asset.alt} /></div>
      <button type="button" onClick={() => closeup.current.close()}>Chiudi ×</button>
    </dialog>
  </div>
}

function Shuttle({ completed, weave, disabled }) {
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
    <span>{completed ? 'Sfila il filo · Apri la mappa' : 'Tessi'}</span>
  </button>
}

export default function TelaChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled, isMusicEnabled }) {
  const slots = draftAnswer.orderedItemIds?.length === challenge.rounds.length
    ? draftAnswer.orderedItemIds : challenge.rounds.map(() => '')
  const routeOpen = draftAnswer.telaMapOpen ?? slots.some(Boolean)
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const order = draftAnswer.artPieceOrder ?? []
  const byId = (id) => challenge.rounds.find((round) => round.id === id)
  const rounds = [...new Set([...order.map(byId).filter(Boolean), ...challenge.rounds])]
  const [initialId] = useState(() => rounds.find((item) => !isArtText(answers[item.id]))?.id)
  const round = byId(draftAnswer.telaSceneId) ?? byId(initialId) ?? rounds[0]
  const filled = rounds.filter((item) => isArtText(answers[item.id])).length
  const completed = filled === rounds.length
  const heading = useArtStepFocus(routeOpen ? 'route' : round.id)
  const [motion, setMotion] = useState('')
  const timer = useRef(null)
  const beat = useRef(null)
  const pull = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  function changeScene(id) {
    onDraftAnswerChange({ telaSceneId: id, telaMapOpen: false })
  }

  function weave() {
    if (timer.current || motion || disabled || !isArtText(answers[round.id])) return
    const index = rounds.indexOf(round)
    const next = [...rounds.slice(index + 1), ...rounds.slice(0, index)].find((item) => !isArtText(answers[item.id]))
    play(next ? beat : pull)
    setMotion(next ? 'weave' : 'unwind')
    timer.current = setTimeout(() => {
      timer.current = null
      setMotion('')
      if (next) changeScene(next.id)
      else onDraftAnswerChange({ telaMapOpen: true, telaSceneId: round.id })
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : next ? 610 : 1450)
  }

  function place(index, id) {
    if (disabled) return
    const orderedItemIds = id ? assignArtSlot(slots, index, id) : slots.map((slot, i) => i === index ? '' : slot)
    onDraftAnswerChange({ orderedItemIds, telaMapOpen: true })
    play(beat)
  }

  return <section className="loom" data-motion={motion} data-night={routeOpen}>
    {isMusicEnabled && <>
      <audio ref={beat} preload="auto" src="/arte-mito/audio/tela-navetta.mp3" />
      <audio ref={pull} preload="auto" src="/arte-mito/audio/tela-ordito.mp3" />
    </>}
    <header>
      <h3 ref={heading} tabIndex={-1}>{routeOpen ? 'Il viaggio verso Itaca' : challenge.title}</h3>
      <details><summary>Come si gioca</summary>
        <p>{challenge.prompt} Scegli un peso per cambiare ricamo. Tocca o trascina la navetta per tessere. Puoi correggere le risposte fino alla conferma.
          Servono 9 punti su 12, con almeno 4 risposte esatte.</p>
      </details>
    </header>
    {routeOpen ? <div className="loom-night">
      <TelaMap rounds={rounds} answers={answers} slots={slots.map(byId)} onAssign={place} disabled={disabled} />
      <footer>
        <button type="button" disabled={disabled} onClick={() => changeScene(round.id)}>↶ Torna alle risposte</button>
        <span role="status">{slots.filter(Boolean).length}/6 tappe</span>
        <button className="loom-submit" type="button" onClick={onSubmit}
          disabled={disabled || !canSubmitArtGame(challenge, draftAnswer)}>Conferma viaggio</button>
      </footer>
    </div> : <div className="loom-day">
      <Scene {...{ round, rounds, answers, changeScene, disabled }} busy={!!motion} />
      <div className="loom-text">
        <p role="status">Ricamo {rounds.indexOf(round) + 1} di 6 · {filled} risposte</p>
        <label>{round.prompt}
          <input type="text" autoComplete="off" disabled={disabled} readOnly={!!motion}
            value={answers[round.id] ?? ''} placeholder="Scrivi la risposta"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                weave()
              }
            }}
            onChange={(event) => onDraftAnswerChange({
              telaSceneId: round.id, multiRoundAnswers: { ...answers, [round.id]: event.target.value },
            })} />
        </label>
        <Shuttle completed={completed} weave={weave} disabled={disabled || !!motion || !isArtText(answers[round.id])} />
      </div>
      {motion === 'unwind' && <p className="loom-verse">Ogni notte, Penelope disfaceva la tela.</p>}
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
