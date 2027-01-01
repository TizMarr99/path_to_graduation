import { useEffect, useRef, useState } from 'react'
import { canStepInMaze, evaluateMaze, isMazeComplete, mazeNeighbors, mazeNodes, restoreMazePath } from '../../../lib/ariadneMaze.js'
import MazeBoard from './AriadneBoard.jsx'
import Bronze from './AriadneBronze.jsx'
import './ariadne-maze.css'

const visions = {
  'filo-orfeo': ['euridice', 'Orfeo vede Euridice svanire nella nebbia'],
  'filo-perseo': ['medusa', 'Medusa riflessa nello scudo fra guerrieri pietrificati'],
  'filo-teseo': ['cnosso', 'Veduta notturna del labirinto di Cnosso'],
}

const endings = {
  'filo-orfeo': 'Un serpente morse Euridice. La lira di Orfeo commosse i sovrani degli Inferi, ma sulla soglia lui si voltò. La perse una seconda volta.',
  'filo-perseo': 'Perseo guardò Medusa nel riflesso dello scudo e la colpì con la spada ricurva. Dal sangue di Medusa nacque Pegaso.',
  'filo-teseo': 'Sette ragazzi e sette ragazze partirono da Atene. Su consiglio di Dedalo, Arianna diede il filo a Teseo. Al ritorno, Egeo vide le vele nere. Dopo la sua morte Teseo divenne re di Atene.',
}

function MinotaurEncounter({ encounter, onContinue, isMusicEnabled }) {
  const dialog = useRef(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return <dialog ref={dialog} className="ariadne-encounter" aria-labelledby="ariadne-encounter-title"
    onCancel={(event) => { event.preventDefault(); onContinue() }}>
    <img src={encounter.image} alt="Il Minotauro fra le mura di pietra, alla luce della fiaccola" />
    {isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/respiro-minotauro.mp3" /> : null}
    <div>
      <h3 id="ariadne-encounter-title">Il Minotauro</h3>
      <p>Hai trovato il centro. Ora ritrova la strada.</p>
      <button type="button" onClick={onContinue}>Torna al labirinto</button>
    </div>
  </dialog>
}

function Inspection({ node, disabled, onClose, onCross }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  return <dialog ref={dialog} className="ariadne-inspection" aria-labelledby="bronze-name"
    onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose() }}>
    <article>
      <div className="ariadne-relief"><Bronze image={node.image} /></div>
      <h3 id="bronze-name">{node.label}</h3>
      <p>{node.description}</p>
      <button type="button" className="ariadne-seal" disabled={disabled} onClick={onCross}>Attraversa e annoda</button>
      <button type="button" onClick={onClose}>Torna al bivio</button>
    </article>
  </dialog>
}

export default function AriadneMazeChallenge(props) {
  const { challenge, draftAnswer, isResolved, onReview } = props
  if (isResolved) return <section className="ariadne-game">
    <h3>Prova conclusa</h3>
    {onReview && <button type="button" onClick={onReview}>Rivedi risultato</button>}
  </section>
  const index = Math.min(draftAnswer.roundCursor ?? 0, challenge.rounds.length - 1)
  const round = challenge.rounds[index]
  return <AriadneRound key={round.id} {...props} round={round} index={index} />
}

function AriadneRound({ challenge, round, index, draftAnswer, onDraftAnswerChange, onSubmit, disabled, isMusicEnabled }) {
  const [overview, setOverview] = useState(false)
  const [inspection, setInspection] = useState(null)
  const knotSound = useRef(null)
  const stage = useRef(null)
  const [vision, description] = visions[round.id]
  const maze = round.maze
  const locked = draftAnswer.lockedRounds?.[round.id]
  const path = restoreMazePath(maze, locked?.answer ?? draftAnswer.multiRoundAnswers?.[round.id])
  const current = path.at(-1)
  const visited = new Set([...(draftAnswer.mazeExploredCells?.[round.id] ?? []), ...path])
  const nodes = mazeNodes(maze, path)
  const inspected = maze.medallions.find((node) => node.id === inspection)
  const complete = isMazeComplete(maze, path)
  const finalRound = index === challenge.rounds.length - 1
  const encounter = current === maze.encounter?.cell && !locked && !draftAnswer.mazeEncounterSeen?.[round.id]
    ? maze.encounter : null
  const result = locked ? evaluateMaze(maze, path) : null

  function savePath(next) {
    if (disabled || locked) return
    setInspection(null)
    onDraftAnswerChange({
      multiRoundAnswers: { ...draftAnswer.multiRoundAnswers, [round.id]: next },
      mazeExploredCells: {
        ...draftAnswer.mazeExploredCells,
        [round.id]: [...new Set([...visited, ...mazeNeighbors(maze, current), ...next, ...mazeNeighbors(maze, next.at(-1))])],
      },
    })
  }

  function step(next) {
    if (disabled || locked || !canStepInMaze(maze, path, next)) return
    if (inspected?.id === next && knotSound.current) {
      knotSound.current.volume = .26
      knotSound.current.currentTime = 0
      void knotSound.current.play().catch(() => {})
    }
    savePath([...path, next])
  }

  function focusMap() {
    stage.current?.querySelector('.ariadne-scene')?.focus({ preventScroll: true })
  }

  function confirm() {
    if (disabled || locked || !complete) return
    onDraftAnswerChange({ lockedRounds: { ...draftAnswer.lockedRounds, [round.id]: { answer: path, visibleCount: 1 } } })
  }

  const rewind = () => { if (path.length > 1) savePath(path.slice(0, -1)) }
  const options = mazeNeighbors(maze, current).filter(cell => canStepInMaze(maze, path, cell))
  const hasBronze = options.some(cell => maze.medallions.some(node => node.id === cell))
  const hint = complete ? 'Sei all’uscita. Controlla i nodi prima di confermare.'
    : !options.length ? 'Il percorso si interrompe qui. Riavvolgi il filo.'
    : hasBronze ? 'Tocca un medaglione per osservarlo prima di scegliere.'
    : 'Tocca una freccia o trascina la fiaccola.'
  const question = maze.questions[nodes.length]?.prompt ?? 'Trova la via d’uscita.'
  return <section className="ariadne-game" aria-label={challenge.title}>
    {isMusicEnabled && !locked && <audio ref={knotSound} preload="none" src="/arte-mito/audio/filo-nodo.mp3" />}
    <header>
      <p>{round.title} · {index + 1} / {challenge.rounds.length}</p>
      <h3 aria-live="polite">{result ? (result.isCorrect ? 'Il filo segue il mito' : 'Il filo ha preso un’altra strada')
        : complete ? 'Il percorso è completo' : question}</h3>
    </header>
    {locked && <div className="ariadne-ending">
      <img src={`/arte-mito/le-storie/filo/${vision}.webp`} alt={description} />
      <p>{endings[round.id]}</p>
    </div>}
    <div ref={stage} className="ariadne-stage">
      <MazeBoard maze={maze} theme={round.id} path={path} seen={visited} inspection={inspection}
        onInspect={setInspection} onStep={step} onRewind={rewind} overview={overview} result={result}
        disabled={disabled || Boolean(encounter)} locked={Boolean(locked)} />
    </div>
    {!locked && <p className="ariadne-help" role="status">{hint}</p>}
    <div className="ariadne-actions">
      {!locked && <>
        <button type="button" disabled={disabled || path.length < 2} onClick={rewind}>↶ Riavvolgi</button>
        <button type="button" aria-pressed={overview} onClick={() => setOverview(!overview)}>{overview ? 'Avvicina' : 'Veduta'}</button>
        {complete && <button type="button" className="ariadne-seal" disabled={disabled} onClick={confirm}>Conferma il percorso</button>}
      </>}
      {locked && <button type="button" className="ariadne-seal" disabled={disabled} onClick={(event) => {
        if (finalRound) onSubmit(event, { continueToNext: true })
        else onDraftAnswerChange({ roundCursor: index + 1 })
      }}>{finalRound ? 'Concludi la prova' : 'Prossimo labirinto'}</button>}
    </div>
    <details key={locked ? 'result' : 'choices'} open={Boolean(locked)} className="ariadne-record">
      <summary>{locked ? 'Le tue risposte' : `Domande e nodi · ${nodes.length} / ${maze.questions.length}`}</summary>
      <ol>{maze.questions.map(({ prompt }, i) => {
        const field = result?.fieldResults[i]
        return <li key={prompt} aria-current={i === nodes.length ? 'step' : undefined}>
          {prompt}
          {field && !field.isCorrect && <del>{field.label}</del>}
          <strong>{field?.expected ?? nodes[i]?.label}</strong>
        </li>
      })}</ol>
      {!locked && <button type="button" disabled={disabled || path.length < 2} onClick={() => savePath([maze.entrance])}>Torna all’ingresso</button>}
    </details>
    {inspected && !locked && <Inspection node={inspected} disabled={disabled}
      onClose={() => setInspection(null)} onCross={() => { step(inspected.id); requestAnimationFrame(focusMap) }} />}
    {encounter && <MinotaurEncounter encounter={encounter} isMusicEnabled={isMusicEnabled} onContinue={() => {
      onDraftAnswerChange({ mazeEncounterSeen: { ...draftAnswer.mazeEncounterSeen, [round.id]: true } })
      requestAnimationFrame(focusMap)
    }} />}
  </section>
}
