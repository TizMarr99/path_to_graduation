import { useId, useRef } from 'react'
import { canStepInMaze, isMazeExitOpen, mazeNeighbors, mazeNodes, mazePoint } from '../../../lib/ariadneMaze.js'
import Bronze from './AriadneBronze.jsx'
import './ariadne-board.css'

const assets = '/arte-mito/le-storie/filo'
const floors = { 'filo-orfeo': 'ade', 'filo-perseo': 'marmo', 'filo-teseo': 'lastre' }
const boardPosition = ([x, y]) => ({ left: `${x}%`, top: `${y}%` })
const directions = {
  ArrowLeft: { label: 'sinistra', arrow: '←' },
  ArrowRight: { label: 'destra', arrow: '→' },
  ArrowUp: { label: 'l’alto', arrow: '↑' },
  ArrowDown: { label: 'il basso', arrow: '↓' },
}

function directionFrom([x, y], [toX, toY]) {
  if (toX < x) return 'ArrowLeft'
  if (toX > x) return 'ArrowRight'
  return toY < y ? 'ArrowUp' : 'ArrowDown'
}

function cordPoint(cell, maze, knots) {
  const [x, y] = mazePoint(cell, maze.size)
  return [x, y + (knots.has(cell) ? 18 / maze.size : 0)]
}

function cordCurve([fromX, fromY], [x, y], i) {
  const dx = x - fromX
  const dy = y - fromY
  const slack = (i % 3 === 1 ? -1 : 1) * .19
  return `M ${fromX} ${fromY} C ${fromX + dx * .32 - dy * slack} ${fromY + dy * .32 + dx * slack}, ${x - dx * .29 + dy * slack * .74} ${y - dy * .29 - dx * slack * .74}, ${x} ${y}`
}

function Thread({ maze, path, knots, width, returning, preview }) {
  const previewId = useId()
  const turns = path.map((cell) => cordPoint(cell, maze, knots))
  return <svg viewBox="0 0 100 100" className={`ariadne-scene-thread${returning ? ' is-returning' : ''}`} aria-hidden="true">
    <defs><path ref={preview} id={previewId} /></defs>
    {turns.slice(1).map((point, i) => {
      const d = cordCurve(turns[i], point, i)
      return <g key={path[i + 1]} className="ariadne-scene-cord-segment">
        <path className="ariadne-cord-shadow" d={d} pathLength="1" />
        <path className="ariadne-cord-red" d={d} pathLength="1" />
        <path className="ariadne-cord-highlight" d={d} pathLength="1" />
      </g>
    })}
    {[...knots].map((id) => {
      const [x, y] = cordPoint(id, maze, knots)
      const knot = 'M0 0 C-9 -5 -8 6 -1 3 C2 2 4 -4 7 -2 C12 3 4 7 0 4 C-3 2 -1 -1 0 0'
      return <g key={id} transform={`translate(${x} ${y}) scale(${width / 39})`}>
        <path className="ariadne-knot-shadow" d={knot} />
        <path className="ariadne-cord-knot" d={knot} />
      </g>
    })}
    <g className="ariadne-preview">
      <use href={`#${previewId}`} className="ariadne-cord-shadow" />
      <use href={`#${previewId}`} className="ariadne-cord-red" />
      <use href={`#${previewId}`} className="ariadne-cord-highlight" />
    </g>
  </svg>
}

const wallCrops = [[108, 4, 277, 90], [228, 1152, 274, 92], [840, 4, 276, 93], [833, 1152, 282, 91]]
const columnCrops = [[5, 151, 92, 267], [1152, 793, 93, 264], [5, 797, 89, 265], [1152, 149, 93, 265]]
const pierCrops = [[305, 3, 91, 87], [214, 4, 90, 85], [306, 1151, 84, 87], [863, 1151, 89, 89]]

function stoneTexture([x, y, width, height]) {
  const atlasSize = 1254
  return {
    '--stone-size': `${atlasSize / width * 100}% ${atlasSize / height * 100}%`,
    '--stone-position': `${x / (atlasSize - width) * 100}% ${y / (atlasSize - height) * 100}%`,
  }
}

// Render each eastern and southern boundary once. A missing edge is a wall.
function Masonry({ maze, cells, exitOpen }) {
  const size = maze.size
  const stone = (px, py, crops, variation) => ({
    ...boardPosition([100 * px / size, 100 * py / size]),
    ...stoneTexture(crops[variation % crops.length]),
  })
  return <div className="ariadne-scene-walls" aria-hidden="true">
    {cells.map(cell => {
      const x = Math.floor(Number(cell) / 10)
      const y = Number(cell) % 10
      const exits = mazeNeighbors(maze, cell).filter(next => exitOpen || (cell !== maze.exit && next !== maze.exit))
      const variation = x * 7 + y * 3
      return <div key={cell}>
        {x === 0 && <i className="vertical" style={stone(x, y + .5, columnCrops, variation)} />}
        {y === 0 && <i style={stone(x + .5, y, wallCrops, variation)} />}
        {!exits.includes(String(Number(cell) + 10)) && <i className="vertical" style={stone(x + 1, y + .5, columnCrops, variation + 1)} />}
        {!exits.includes(String(Number(cell) + 1)) && <i style={stone(x + .5, y + 1, wallCrops, variation + 1)} />}
        {x && y ? <b style={stone(x, y, pierCrops, variation + 2)} /> : null}
      </div>
    })}
  </div>
}

export default function MazeBoard({
  maze, path, seen, inspection, onInspect, onStep, disabled, locked,
  overview, result, onRewind, theme,
}) {
  const board = useRef(null)
  const drag = useRef(null)
  const map = useRef(null)
  const preview = useRef(null)
  const current = path.at(-1)
  const position = mazePoint(current, maze.size)
  const adjacent = mazeNeighbors(maze, current)
  const lit = new Set([current, ...adjacent, ...adjacent.flatMap((cell) => mazeNeighbors(maze, cell))])
  const medallions = new Map(maze.medallions.map((node) => [node.id, node]))
  const exitOpen = isMazeExitOpen(maze, path)
  const icons = new Map([
    ...maze.medallions.map((node) => [node.id, node.image]),
    [maze.entrance, `${assets}/s-21-bronzo.webp`],
    ...(exitOpen ? [[maze.exit, `${assets}/s-23-bronzo.webp`]] : []),
    ...(maze.encounter ? [[maze.encounter.cell, `${assets}/s-22-bronzo.webp`]] : []),
  ])
  const cells = Array.from({ length: maze.size ** 2 }, (_, index) =>
    String(Math.floor(index / maze.size) * 10 + (index % maze.size)))
  const nodes = mazeNodes(maze, path)
  const knots = new Set(nodes.map(({ id }) => id))
  const answered = new Set(maze.questions.slice(0, nodes.length).flatMap(question => question.cells))
  const evaluations = new Map(result?.fieldResults.map((field, index) => [nodes[index]?.id, field.isCorrect]))
  const [x, y] = position
  const width = 100 / maze.size
  const torchPosition = boardPosition([x + width * .09, y - width * .07])
  const returning = Boolean(maze.encounter && path.includes(maze.encounter.cell) && !locked)
  const isOverview = overview || locked
  const steps = adjacent.filter((cell) => canStepInMaze(maze, path, cell))
    .map((cell) => ({ cell, key: directionFrom(position, mazePoint(cell, maze.size)) }))

  const approaching = Boolean(maze.encounter && !returning && !locked &&
    steps.some(({ cell }) => cell === maze.encounter.cell))

  function activate(cell) {
    if (medallions.has(cell)) onInspect(cell)
    else onStep(cell)
  }

  function startDrag(event) {
    if (disabled || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, cell: current, pointerId: event.pointerId }
  }

  function dragTarget(event) {
    const origin = drag.current
    if (disabled || origin?.cell !== current || origin.pointerId !== event.pointerId) return null
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    const distance = Math.max(Math.abs(dx), Math.abs(dy))
    if (distance < 3) return null
    const key = directionFrom([0, 0], Math.abs(dx) > Math.abs(dy) ? [dx, 0] : [0, dy])
    const cell = steps.find(step => step.key === key)?.cell
    const previous = path.at(-2)
    const rewind = Boolean(previous && onRewind && directionFrom(position, mazePoint(previous, maze.size)) === key)
    if (!cell && !rewind) return null
    const cellPixels = map.current.getBoundingClientRect().width / maze.size
    return { cell: cell ?? previous, rewind, distance, cellPixels }
  }

  function moveDrag(event) {
    const target = dragTarget(event)
    if (!target) {
      preview.current?.removeAttribute('d')
      return
    }
    const start = cordPoint(current, maze, knots)
    const dest = cordPoint(target.cell, maze, knots)
    const fraction = Math.min(1, target.distance / target.cellPixels)
    const end = start.map((value, i) => value + (dest[i] - value) * fraction)
    preview.current?.setAttribute('d', cordCurve(start, end, path.length - 1))
  }

  function clearDrag(event) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    preview.current?.removeAttribute('d')
  }

  function endDrag(event) {
    const target = dragTarget(event)
    clearDrag(event)
    if (!target || target.distance < Math.max(18, target.cellPixels * .28)) return
    if (target.rewind) onRewind()
    else activate(target.cell)
  }

  function handleKey(event) {
    if (disabled || locked || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (Object.hasOwn(directions, event.key)) {
      event.preventDefault()
      const step = steps.find(({ key }) => key === event.key)
      if (step) {
        if (!medallions.has(step.cell)) board.current?.focus({ preventScroll: true })
        activate(step.cell)
      }
    } else if (event.key === 'Backspace' && path.length > 1 && onRewind) {
      event.preventDefault()
      board.current?.focus({ preventScroll: true })
      onRewind()
    }
  }

  return <div ref={board} className="ariadne-scene" data-theme={theme} data-approaching={approaching} role="group" aria-label="Labirinto"
    aria-keyshortcuts={locked ? undefined : 'ArrowLeft ArrowRight ArrowUp ArrowDown Backspace'}
    tabIndex={locked ? undefined : 0} onKeyDown={handleKey}>
    <div ref={map} className="ariadne-scene-map" data-overview={Boolean(isOverview)}
      style={{ '--zoom': isOverview ? 1 : Math.max(1.34, maze.size / 3.2), '--cell-size': `${width}%`, '--camera-x': x / 100, '--camera-y': y / 100 }}>
      <img className="ariadne-scene-floor" src={`${assets}/${floors[theme]}.webp`} alt="" draggable="false" />
      <div className="ariadne-scene-patina" aria-hidden="true" />
      {[...icons].filter(([cell]) => locked || lit.has(cell) || seen.has(cell) || cell === maze.encounter?.cell).map(([cell, image]) => {
        const evaluated = evaluations.has(cell)
        return <span key={cell} data-spent={answered.has(cell) && !knots.has(cell)} className={`ariadne-scene-bronze${inspection === cell ? ' is-inspected' : ''}`}
          style={boardPosition(mazePoint(cell, maze.size))} aria-hidden="true">
          <Bronze image={image} />
          {evaluated && <span className="ariadne-scene-mark" data-correct={evaluations.get(cell)}>{evaluations.get(cell) ? '✓' : '×'}</span>}
        </span>
      })}
      <Masonry maze={maze} cells={cells} exitOpen={exitOpen} />
      {!locked && <>
        <svg viewBox="0 0 100 100" className="ariadne-scene-fog" aria-hidden="true">
          <g>
            {cells.map((cell) => {
              const [cellX, cellY] = mazePoint(cell, maze.size)
              return <rect key={cell} x={cellX - width / 2} y={cellY - width / 2}
                width={width + .12} height={width + .12}
                fillOpacity={cell === current ? .04 : adjacent.includes(cell) ? .24
                  : lit.has(cell) ? .48 : seen.has(cell) || cell === maze.encounter?.cell ? .67 : .9} />
            })}
          </g>
        </svg>
        <span className="ariadne-scene-light" style={torchPosition} aria-hidden="true" />
        {returning && !disabled && <span className="ariadne-scene-return" aria-hidden="true" />}
      </>}
      <Thread maze={maze} path={path} knots={knots} width={width} returning={returning && !disabled} preview={preview} />
      {!locked && <>
        <span className="ariadne-scene-torch" style={torchPosition} aria-hidden="true"><i /></span>
        <span className="ariadne-drag" style={boardPosition(position)} aria-hidden="true"
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
          onPointerCancel={clearDrag} onLostPointerCapture={clearDrag} />
        {steps.map(({ cell, key }) => {
          const node = medallions.get(cell)
          const { label, arrow } = directions[key]
          const target = node?.label ?? (cell === maze.exit ? 'Uscita' : cell === maze.encounter?.cell ? 'Minotauro' : `Passaggio verso ${label}`)
          return <button key={cell} type="button" className={`ariadne-step ariadne-scene-step${node ? ' is-bronze' : ''}`}
            aria-label={node ? `Ispeziona ${target}` : target} title={target}
            aria-pressed={node ? inspection === cell : undefined}
            style={boardPosition(mazePoint(cell, maze.size))} disabled={disabled}
            onClick={(event) => {
              if (event.detail === 0 && !node) board.current?.focus({ preventScroll: true })
              activate(cell)
            }}>
            {!node && <span aria-hidden="true">{arrow}</span>}
          </button>
        })}
      </>}
    </div>
    <div className="ariadne-scene-vignette" aria-hidden="true" />
  </div>
}
