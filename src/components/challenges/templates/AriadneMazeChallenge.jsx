import { useEffect, useRef, useState } from 'react'
import { canStepInMaze, evaluateMaze, isMazeComplete, mazeNeighbors, mazeNodes, mazePoint, restoreMazePath } from '../../../lib/ariadneMaze.js'
import { artColumns } from '../common/ArtGameControls.jsx'
import './ariadne-maze.css'

const assets = '/arte-mito/le-storie/filo'
const boardPosition = ([x, y]) => ({ left: `${x}%`, top: `${y}%` })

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
      <button type="button" onClick={onContinue}>Torna al labirinto</button>
    </div>
  </dialog>
}

function MazeBoard({ maze, path, seen, inspection, onInspect, onStep, disabled, locked }) {
  const current = path.at(-1)
  const position = mazePoint(current, maze.size)
  const adjacent = mazeNeighbors(maze, current)
  const lit = new Set([current, ...adjacent, ...adjacent.flatMap((cell) => mazeNeighbors(maze, cell))])
  const cells = Array.from({ length: maze.size ** 2 }, (_, index) =>
    String(Math.floor(index / maze.size) * 10 + (index % maze.size)))
  const medallions = new Map(maze.medallions.map((node) => [node.id, node]))
  const icons = new Map([
    ...maze.medallions.map((node) => [node.id, node.image]),
    [maze.entrance, `${assets}/s-21-bronzo.webp`],
    [maze.exit, `${assets}/s-23-bronzo.webp`],
    ...(maze.encounter ? [[maze.encounter.cell, `${assets}/s-22-bronzo.webp`]] : []),
  ])
  const torchPosition = boardPosition(position)
  const points = path.map((cell) => mazePoint(cell, maze.size).join(',')).join(' ')
  const cellWidth = 100 / maze.size
  return <div className="ariadne-board" role="group" aria-label="Labirinto" style={{ '--cell-size': `${cellWidth}%` }}>
    <img className="ariadne-floor" src={`${assets}/pavimento.webp`} alt="" />
    {[...icons].filter(([cell]) => locked || lit.has(cell) || seen.has(cell) || cell === maze.encounter?.cell).map(([cell, image]) =>
      <img key={cell} src={image} alt="" className={`ariadne-medallion${inspection === cell ? ' is-inspected' : ''}`}
        style={boardPosition(mazePoint(cell, maze.size))} />)}
    <svg viewBox="0 0 100 100" className="ariadne-thread" aria-hidden="true">
      <polyline points={points} className="ariadne-thread-shadow" />
      <polyline points={points} className="ariadne-thread-cord" />
      <polyline points={points} className="ariadne-thread-stitches" />
      {mazeNodes(maze, path).map(({ id }) => {
        const [cx, cy] = mazePoint(id, maze.size)
        return <circle key={id} cx={cx} cy={cy} r="0.85" />
      })}
    </svg>
    <img className="ariadne-walls" src={maze.wallsImage} alt="" />
    {!locked && <>
      <svg viewBox="0 0 100 100" className="ariadne-fog" aria-hidden="true">
        {cells.map((cell) => {
          const [x, y] = mazePoint(cell, maze.size)
          return <rect key={cell} x={x - cellWidth / 2} y={y - cellWidth / 2}
            width={cellWidth + 0.04} height={cellWidth + 0.04}
            fillOpacity={cell === current ? 0 : adjacent.includes(cell) ? 0.2
              : lit.has(cell) ? 0.46 : seen.has(cell) || cell === maze.encounter?.cell ? 0.64 : 0.92} />
        })}
      </svg>
      <img src={`${assets}/luce-torcia.webp`} alt="" className="ariadne-light" style={torchPosition} />
      <span className="ariadne-torch" style={torchPosition} aria-hidden="true" />
      {adjacent.filter((cell) => canStepInMaze(maze, path, cell)).map((cell) => {
        const node = medallions.get(cell)
        const [x, y] = mazePoint(cell, maze.size)
        const direction = x < position[0] ? 'sinistra' : x > position[0] ? 'destra' : y < position[1] ? 'su' : 'giù'
        const target = node?.label ?? (cell === maze.exit ? 'Uscita' : cell === maze.encounter?.cell ? 'Minotauro' : `Passaggio verso ${direction}`)
        return <button key={cell} type="button" className={`ariadne-step${node ? ' is-medallion' : ''}`}
          aria-label={node ? `Ispeziona ${target}` : target}
          style={boardPosition([x, y])} disabled={disabled}
          onClick={() => node ? onInspect(cell) : onStep(cell)}>
          {node ? null : <span aria-hidden="true">{direction === 'sinistra' ? '←' : direction === 'destra' ? '→' : direction === 'su' ? '↑' : '↓'}</span>}
        </button>
      })}
    </>}
  </div>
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
  const [inspection, setInspection] = useState(null)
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
    if (canStepInMaze(maze, path, next)) savePath([...path, next])
  }

  function confirm() {
    if (disabled || locked || !complete) return
    onDraftAnswerChange({ lockedRounds: { ...draftAnswer.lockedRounds, [round.id]: { answer: path, visibleCount: 1 } } })
  }

  return <section className="ariadne-game @container" aria-label={challenge.title}>
    <header>
      <p>Labirinto {index + 1} di {challenge.rounds.length}</p>
      <h3>{round.title}</h3>
    </header>
    <div className={`${artColumns} @min-[40rem]:grid-rows-[auto_1fr]`}>
      <ol className="ariadne-questions @min-[40rem]:col-start-2 @min-[40rem]:row-start-1">
        {maze.questions.map(({ prompt }, i) => <li key={prompt} aria-current={i === nodes.length ? 'step' : undefined}>
          <span>{prompt}</span>{nodes[i] && <strong>{nodes[i].label}</strong>}
        </li>)}
      </ol>
      <div className="mx-auto w-full max-w-[39rem] @min-[40rem]:col-start-1 @min-[40rem]:row-span-2 @min-[40rem]:row-start-1 @min-[40rem]:max-w-[min(100%,55dvh)]">
        <MazeBoard maze={maze} path={path} seen={visited} inspection={inspection} onInspect={setInspection}
          onStep={step} disabled={disabled || Boolean(encounter)} locked={Boolean(locked)} />
      </div>
      <div className="space-y-3 @min-[40rem]:col-start-2 @min-[40rem]:row-start-2">
        {inspected && !locked && <aside className="ariadne-inspection" aria-label="Medaglione ispezionato">
          <img src={inspected.image} alt="" />
          <div><h4>{inspected.label}</h4><p>{inspected.description}</p></div>
          <button type="button" disabled={disabled} onClick={() => step(inspected.id)}>Attraversa</button>
        </aside>}
        {result ? <div className="ariadne-result" role="status">
          <h4>{result.isCorrect ? 'Il filo segue il mito' : 'Il filo ha preso un’altra strada'}</h4>
          <ol>{result.fieldResults.map(({ label, expected, isCorrect }) =>
            <li key={expected}>{isCorrect ? expected : `${label} → ${expected}`}</li>)}</ol>
        </div> : <p className="ariadne-help" role="status">
          {complete ? 'Sei all’uscita. Puoi confermare il percorso.'
            : current === maze.exit ? 'Hai raggiunto l’uscita prima di raccogliere tutti i nodi. Riavvolgi il filo.'
            : `${nodes.length} di ${maze.questions.length} nodi. Ispeziona un medaglione prima di attraversarlo.`}
        </p>}
        <div className="ariadne-actions">
          {!locked && <>
            <button type="button" disabled={disabled || path.length < 2} onClick={() => savePath(path.slice(0, -1))}>Riavvolgi un passo</button>
            <button type="button" disabled={disabled || path.length < 2} onClick={() => savePath([maze.entrance])}>Torna all’ingresso</button>
            <button type="button" disabled={disabled || !complete} onClick={confirm}>Conferma il percorso</button>
          </>}
          {locked && <button type="button" disabled={disabled} onClick={(event) => {
            if (finalRound) onSubmit(event, { continueToNext: true })
            else onDraftAnswerChange({ roundCursor: index + 1 })
          }}>{finalRound ? 'Concludi la prova' : 'Prossimo labirinto'}</button>}
        </div>
      </div>
    </div>
    {encounter && <MinotaurEncounter encounter={encounter} isMusicEnabled={isMusicEnabled} onContinue={() =>
      onDraftAnswerChange({ mazeEncounterSeen: { ...draftAnswer.mazeEncounterSeen, [round.id]: true } })} />}
  </section>
}
