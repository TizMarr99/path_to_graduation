import { useEffect, useLayoutEffect, useId, useRef, useState } from 'react'
import { positionStyle } from '../../../lib/artGames.js'
import './TelaMap.css'

const assets = '/arte-mito/le-storie/tela/'
const routePoints = [[682, 595], [631, 455], [402, 392], [510, 515], [750, 522], [804, 667]]
// Same continuous Bézier segments as the seven stitched legs in tr-09.svg.
const voyage = 'M1110 416C1050 725 949 696 682 595C568 598 579 532 631 455C563 319 491 327 402 392C327 482 381 526 510 515C582 461 673 475 750 522C776 574 708 675 804 667C932 670 846 577 901 521'
const zoomLevels = [1, 1.65, 2.4]
const fanAngles = [25, 16, 5, -5, -16, -25]

const emblems = {
  ciclopi: {
    name: 'Grotta',
    art: 'M6 38 12 23 21 9 27 15 31 12 42 38ZM16 38c0-7 3-13 8-13s8 6 8 13M20 20l4-4 4 4M10 41h28',
  },
  eea: {
    name: 'Coppa',
    art: 'M12 12h24l-3 10c-1 5-5 8-9 8s-8-3-9-8Zm1 4H7c0 6 4 10 10 10m18-10h6c0 6-4 10-10 10M24 30v10m-9 0h18M17 17h14',
  },
  morti: {
    name: 'Spada',
    art: 'M24 5 20 14l1 18h6l1-18Zm0 10v17m-11 0h22m-13 0v9m4-9v9m-6 0h8M12 20l3 2-3 2-3-2Zm24 0 3 2-3 2-3-2Z',
  },
  sirene: {
    name: 'Albero e vela',
    art: 'M8 34c8 2 24 2 32-2l-5 7H14ZM24 8v27m-9-21h17c-4 5-4 10-1 15H13c3-4 4-10 2-15Zm9 7 11 11M6 43q5-4 9 0 4-4 9 0 5-4 9 0 4-4 9 0',
  },
  stretto: {
    name: 'Vortice',
    art: 'M40 23a16 16 0 0 1-30 8C4 19 13 9 24 9c10 0 15 8 12 16-2 7-11 10-17 6-7-5-3-15 4-15 5 0 8 5 6 9-2 4-8 3-8-1m-15-6 3-8 6-3m18 31 6-4 4-7',
  },
  ogigia: {
    name: 'Telaio',
    art: 'M11 40V10m26 30V10M8 13h32M8 36h32M16 14v21m5-21v21m6-21v21m5-21v21m-17-12 17 7m-17-3 17 7M7 43h8m18 0h8',
  },
}

function atPosition([x, y]) {
  return positionStyle([x / 1536, y / 1024])
}

function Emblem({ round }) {
  return <svg className="tela-map__emblem" viewBox="0 0 48 48" aria-hidden="true">
    <path d={emblems[round.id]?.art ?? 'M24 7 39 24 24 41 9 24Z'} />
  </svg>
}

export default function TelaMap({
  slots, rounds, answers = {}, onAssign, disabled = false, arrived = false, reveal = !onAssign,
}) {
  const titleId = useId()
  const helpId = useId()
  const fanId = useId()
  const viewport = useRef(null)
  const checkpointRefs = useRef([])
  const fan = useRef(null)
  const dialog = useRef(null)
  const [zoomIndex, setZoomIndex] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 520px)').matches ? 1 : 0)
  const returnToCenter = useRef(zoomIndex ? [.49, .5] : null)
  const restoreCheckpoint = useRef(null)
  const [active, setActive] = useState(null)
  const [inspectedId, setInspectedId] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const zoom = zoomLevels[zoomIndex]
  const canEdit = Boolean(onAssign && !disabled && !reveal)
  const inspected = rounds.find((round) => round.id === inspectedId) ?? slots[active]
  const from = inspected ? slots.findIndex((slot) => slot?.id === inspected.id) : -1

  useLayoutEffect(() => {
    if (!returnToCenter.current || !viewport.current) return
    const [x, y] = returnToCenter.current
    const { clientWidth, clientHeight, scrollWidth, scrollHeight } = viewport.current
    viewport.current.scrollLeft = x * scrollWidth - clientWidth / 2
    viewport.current.scrollTop = y * scrollHeight - clientHeight / 2
    returnToCenter.current = null
  }, [zoom])

  useEffect(() => {
    if (active !== null && canEdit) {
      (fan.current?.querySelector('[data-current]') ?? fan.current?.querySelector('.tela-map__leaf'))?.focus({ preventScroll: true })
    } else if (active === null && restoreCheckpoint.current !== null) {
      checkpointRefs.current[restoreCheckpoint.current]?.focus({ preventScroll: true })
      restoreCheckpoint.current = null
    }
  }, [active, canEdit])

  useEffect(() => {
    if (inspectedId && !dialog.current?.open) dialog.current?.showModal()
  }, [inspectedId])

  // Fit the fan around the real eyelet, including after panning or rotating a phone.
  useLayoutEffect(() => {
    const node = fan.current
    const frame = viewport.current
    const point = checkpointRefs.current[active]
    if (!node || !point) return
    const positionFan = () => {
      const x = point.offsetLeft - frame.scrollLeft
      const y = point.offsetTop - frame.scrollTop
      const width = node.offsetWidth
      const height = node.offsetHeight
      const left = Math.max(0, Math.min(x - width / 2, frame.clientWidth - width))
      const above = y + height + 12 > frame.clientHeight && y > height + 12
      const top = above ? y - height - 12 : Math.max(0, Math.min(frame.clientHeight - height, y + 12))
      node.style.left = left + 'px'
      node.style.top = top + 'px'
      node.dataset.above = String(above)
      node.style.setProperty('--pin', Math.max(50, Math.min(width - 50, x - left)) + 'px')
    }
    const observer = new ResizeObserver(positionFan)
    observer.observe(frame)
    frame.addEventListener('scroll', positionFan)
    positionFan()
    return () => {
      observer.disconnect()
      frame.removeEventListener('scroll', positionFan)
    }
  }, [active, zoom])

  function changeZoom(nextIndex) {
    const { clientWidth, clientHeight, scrollWidth, scrollHeight, scrollLeft, scrollTop } = viewport.current
    returnToCenter.current = [
      (scrollLeft + clientWidth / 2) / scrollWidth,
      (scrollTop + clientHeight / 2) / scrollHeight,
    ]
    setZoomIndex(nextIndex)
  }

  function pan(event) {
    if (event.target !== event.currentTarget || zoom === 1) return
    const offsets = { ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, -70], ArrowDown: [0, 70] }
    const offset = offsets[event.key]
    if (!offset) return
    event.preventDefault()
    viewport.current.scrollBy(...offset)
  }

  function closeFan() {
    restoreCheckpoint.current = active
    setActive(null)
  }

  function openCheckpoint(index) {
    if (!canEdit && !slots[index]) return
    if (active === index && canEdit) {
      closeFan()
      return
    }
    setActive(index)
    if (!canEdit) setInspectedId(slots[index].id)
  }

  function assign(id) {
    if (!canEdit || active === null) return
    onAssign(active, id)
    setAnnouncement(id ? `Frammento assegnato alla tappa ${active + 1}.` : `Tappa ${active + 1} liberata.`)
    dialog.current?.close()
    setInspectedId('')
    closeFan()
  }

  return <section className="tela-map" aria-label="Mappa ricamata del viaggio">
    <div className="tela-map__toolbar">
      <p className="tela-map__help" id={helpId}>{canEdit
        ? 'Tocca una tappa sulla rotta e scegli un lembo.'
        : 'Apri le tappe ricamate per rivedere i frammenti.'}</p>
      <div className="tela-map__zoom" role="group" aria-label="Zoom della mappa">
        <button type="button" aria-label="Riduci lo zoom" disabled={zoomIndex === 0}
          onClick={() => changeZoom(zoomIndex - 1)}>−</button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Ingrandisci la mappa" disabled={zoomIndex === zoomLevels.length - 1}
          onClick={() => changeZoom(zoomIndex + 1)}>+</button>
      </div>
    </div>
    <div className="tela-map__frame">
      <div className="tela-map__viewport" data-zoomed={zoom > 1} ref={viewport} tabIndex={zoom > 1 ? 0 : undefined}
        role="region" aria-label="Rotta da Troia a Itaca" aria-describedby={helpId}
        aria-description={zoom > 1 ? 'Scorri la mappa o usa le frecce della tastiera per spostarti.' : undefined}
        onKeyDown={pan}>
        <div className="tela-map__canvas" style={{ width: `${zoom * 100}%` }}>
          <img className="tela-map__base" src={`${assets}tr-07.webp`} alt="Mediterraneo ricamato sul telaio di Penelope" />
          <img className="tela-map__layer tela-map__night" src={`${assets}tr-16.svg`} alt="" />
          <img className="tela-map__layer" src={`${assets}tr-09.svg`} alt="" />
          {routePoints.map((_, index) => slots[index] && <img className="tela-map__layer tela-map__thread"
            key={index} src={`${assets}tr-${10 + index}.svg`} alt="" />)}
          <span className="tela-map__place tela-map__place--start" style={atPosition([1110, 416])}>Troia</span>
          <span className="tela-map__place" style={atPosition([901, 521])}>Itaca</span>
          {arrived && <svg className="tela-map__layer" viewBox="0 0 1536 1024" role="img"
            aria-label="La nave di Ulisse ha raggiunto Itaca">
            <image href={`${assets}tr-17.svg`} className="tela-map__ship" x="-68" y="-75" width="136" height="114">
              <animateMotion dur="5s" path={voyage} fill="freeze" />
            </image>
            <image href={`${assets}tr-17.svg`} className="tela-map__landed" x="833" y="446" width="136" height="114" />
          </svg>}
          {routePoints.map((point, index) => {
            const round = slots[index]
            const number = rounds.findIndex((item) => item.id === round?.id) + 1
            return <button key={index} className="tela-map__checkpoint" style={atPosition(point)}
              ref={(node) => { checkpointRefs.current[index] = node }}
              type="button" data-filled={Boolean(round)}
              aria-label={`Tappa ${index + 1}, ${round ? (reveal ? round.solutionLabel : `frammento ${number}`) : 'libera'}`}
              aria-expanded={canEdit ? active === index : undefined}
              aria-controls={canEdit && active === index ? fanId : undefined}
              aria-haspopup={!canEdit && round ? 'dialog' : undefined}
              disabled={!canEdit && !round} onClick={() => openCheckpoint(index)}>
              <span>{index + 1}</span>
            </button>
          })}
        </div>
      </div>
      {canEdit && active !== null && <div className="tela-map__fan" id={fanId} ref={fan}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            closeFan()
          }
        }}>
        <div className="tela-map__fan-caption">
          <span>Tappa {active + 1}</span>
          <button type="button" aria-label="Chiudi i lembi" onClick={closeFan}>×</button>
        </div>
        <svg className="tela-map__fan-threads" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0Q35 6 13 14M50 0Q40 8 28 17M50 0Q48 9 43 20M50 0Q52 9 57 20M50 0Q60 8 72 17M50 0Q65 6 87 14" />
        </svg>
        <div className="tela-map__leaves" role="group" aria-label={`Frammenti per la tappa ${active + 1}`}>
          {rounds.map((round, index) => {
            const assignedAt = slots.findIndex((slot) => slot?.id === round.id)
            return <button key={round.id} className="tela-map__leaf" type="button"
              style={{ '--spread': `${(index - 2.5) * 14.5}%`, '--angle': `${fanAngles[index]}deg`, '--rise': Math.abs(index - 2.5) }}
              aria-label={`Frammento ${index + 1}, ${emblems[round.id]?.name ?? 'ricamo'}`}
              aria-haspopup="dialog"
              aria-description={assignedAt >= 0 ? `Assegnato alla tappa ${assignedAt + 1}` : undefined}
              data-current={assignedAt === active ? '' : undefined}
              onClick={() => setInspectedId(round.id)}>
              <span className="tela-map__cloth"><Emblem round={round} /><span>{index + 1}</span></span>
            </button>
          })}
        </div>
      </div>}
    </div>
    <p className="sr-only" role="status">{announcement}</p>
    <dialog className="tela-map__dialog" ref={dialog} aria-labelledby={titleId}
      onClose={(event) => {
        if (event.currentTarget.open) return
        setInspectedId('')
        if (!canEdit) closeFan()
      }}>
      {inspectedId && inspected && <div className="tela-map__detail">
        <header className="tela-map__detail-head">
          <h4 id={titleId}>{reveal ? inspected.solutionLabel : `Frammento ${rounds.indexOf(inspected) + 1}`}</h4>
          <button autoFocus type="button" aria-label="Chiudi il frammento" onClick={() => dialog.current?.close()}>×</button>
        </header>
        {inspected.assets?.[0] && <img src={inspected.assets[0].src} alt={inspected.assets[0].alt || 'Frammento ricamato'} />}
        <p>{inspected.prompt}</p>
        {reveal ? <p><strong>Risposta</strong> {inspected.acceptedAnswers?.[0]}</p>
          : <p><strong>La tua risposta</strong> {answers[inspected.id]?.trim() || '—'}</p>}
        {canEdit && <div className="tela-map__detail-actions">
          {from >= 0 && from !== active && <p>Assegnato alla tappa {from + 1}.</p>}
          {from === active
            ? <button type="button" onClick={() => assign('')}>Libera la tappa {active + 1}</button>
            : <button type="button" onClick={() => assign(inspected.id)}>
              {from >= 0 ? 'Sposta' : 'Assegna'} alla tappa {active + 1}
            </button>}
        </div>}
      </div>}
    </dialog>
  </section>
}
