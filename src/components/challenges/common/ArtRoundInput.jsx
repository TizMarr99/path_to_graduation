import { useEffect, useRef, useState } from 'react'
import { ArtText, ArtWorkbench, artButton, artColumns, artMarker } from './ArtGameControls.jsx'
import { artPointFromEvent, assignArtSlot, positionStyle, shadowTourFinished } from '../../../lib/artGames.js'

const shadowDuration = 5000

function preloadImage(asset) {
  const img = new Image()
  img.src = asset.src
  return img.decode()
}

export function ShadowRoundInput({ challenge, round, draftAnswer, challengeState, onChallengeStateChange,
  onDraftAnswerChange, onBuyArtHint, isMusicEnabled, credits, value, onChange, disabled }) {
  const deadline = challengeState.observationDeadlines?.[round.id]
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [lamp, setLamp] = useState(null)
  const [now, setNow] = useState(Date.now)
  const pending = useRef(false)
  const generation = useRef(0)
  const stage = useRef(null)
  const paid = draftAnswer.artTools?.[round.id]?.lamps ?? []
  const assets = round.assets
  const remaining = deadline - now
  const active = remaining > 0 ? Math.max(0, Math.min(3, Math.floor((shadowDuration - remaining) / 1250))) : null
  const finished = shadowTourFinished(challengeState, round.id, now)
  const shown = active ?? (finished ? lamp : null)

  useEffect(() => () => { generation.current += 1 }, [])

  useEffect(() => {
    if (deadline > Date.now()) stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [deadline])

  useEffect(() => {
    if (!deadline || active === null) return
    const next = deadline - shadowDuration + (active + 1) * 1250
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, next - Date.now()))
    return () => clearTimeout(timer)
  }, [active, deadline])

  useEffect(() => {
    if (!isMusicEnabled || active === null || !round.art.sound) return
    const sound = new Audio(round.art.sound)
    sound.volume = 0.3
    sound.play().catch(() => {})
    return () => sound.pause()
  }, [active, isMusicEnabled, round.art.sound])

  async function start() {
    if (pending.current || deadline || disabled) return
    pending.current = true
    setLoading(true)
    setError(false)
    const attempt = generation.current
    try {
      await Promise.all(assets.map(preloadImage))
      if (attempt !== generation.current) return
      stage.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      const startTime = Date.now()
      setNow(startTime)
      onChallengeStateChange({
        observationDeadlines: { ...challengeState.observationDeadlines, [round.id]: startTime + shadowDuration },
      })
    } catch {
      if (attempt === generation.current) setError(true)
    } finally {
      pending.current = false
      if (attempt === generation.current) setLoading(false)
    }
  }

  function chooseLamp(index) {
    if (!finished || disabled) return
    if (!paid.includes(index)) {
      if (paid.length >= 2 || !onBuyArtHint?.(challenge.artHintCost, 'Riaccensione lampada')) return
      onDraftAnswerChange({ artTools: { ...draftAnswer.artTools, [round.id]: { lamps: [...paid, index] } } })
    }
    setLamp(lamp === index ? null : index)
  }

  return <ArtWorkbench artwork={
    <figure ref={stage} className="relative mx-auto grid aspect-square w-[min(100%,48dvh)] max-w-md place-items-center overflow-hidden rounded-xl bg-black">
      <img src="/arte-mito/lo-sguardo/ombre/s-01.webp" alt=""
        className={`absolute inset-0 size-full object-cover transition-opacity duration-150 motion-reduce:transition-none ${shown === null ? 'opacity-20' : 'opacity-70'}`} />
      <img src="/arte-mito/lo-sguardo/ombre/s-02.webp" alt=""
        className={`absolute inset-0 size-full object-fill transition-opacity duration-150 motion-reduce:transition-none ${shown === null ? 'opacity-0' : 'opacity-35'}`} />
      {assets.map((asset, index) => <img key={asset.id} src={asset.src} alt={shown === index ? `Sagoma illuminata dalla lampada ${index + 1}` : ''}
        className={`absolute inset-0 size-full object-contain transition-opacity duration-150 motion-reduce:transition-none ${shown === index ? 'opacity-100' : 'opacity-0'}`} />)}
      {shown === null && <span className="z-10 text-sm text-slate-400">Telo al buio</span>}
    </figure>}>
    {!deadline && <button className="round-confirm" type="button" disabled={disabled || loading} onClick={start}>
      {loading ? 'Caricamento delle sagome…' : error ? 'Riprova il caricamento' : 'Accendi le luci'}
    </button>}
    {error && <p role="status">Le sagome non si sono caricate. Puoi riprovare.</p>}
    {active !== null && <div className="space-y-2">
      <p role="status" className="text-sm text-slate-300">Lampada {active + 1} di 4</p>
      <div className="grid max-w-48 grid-cols-4 gap-1" aria-hidden="true">
        {assets.map((asset, index) => <span key={asset.id}
          className={`h-1 rounded-full ${index === active ? 'bg-amber-200' : index < active ? 'bg-cyan-200/60' : 'bg-slate-700'}`} />)}
      </div>
    </div>}
    {finished && <>
      <ArtText label="Titolo della scultura" value={value} onChange={onChange} disabled={disabled} />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Lampade da riaccendere">
        {assets.map((asset, index) => <button key={asset.id} type="button" className={artButton} aria-pressed={lamp === index}
          disabled={disabled || (!paid.includes(index) && (paid.length >= 2 || credits < challenge.artHintCost))}
          onClick={() => chooseLamp(index)}>
          Lampada {index + 1}{paid.includes(index) ? ' · acquistata' : ` · ${challenge.artHintCost} cr`}
        </button>)}
      </div>
      <div className="round-submit-row">
        <button className="round-confirm" type="submit" disabled={disabled || !value.trim()}>Conferma risposta</button>
      </div>
    </>}
  </ArtWorkbench>
}

export function RestorationRoundInput({ round, value, onChange, disabled, order, readonly = false }) {
  const [selected, setSelected] = useState('')
  const tiles = round.choices
  const slots = value.length === 5 ? value : Array(5).fill('')
  const tileSrc = (id) => tiles.find((choice) => choice.id === id)?.imageSrc
  const tileNumber = (id) => order.indexOf(id) + 1
  return <div className={readonly ? 'space-y-4' : artColumns}>
    {!readonly && <div className="space-y-2 @min-[40rem]:col-start-2 @min-[40rem]:row-start-1">
      <p className="text-sm text-slate-300" role="status">{selected ? `Frammento ${tileNumber(selected)} selezionato. Scegli un posto.` : 'Frammenti disponibili'}</p>
      <div className="grid grid-cols-6 gap-1 @min-[40rem]:grid-cols-3" role="group" aria-label="Frammenti disponibili">
        {order.map((id) => <button key={id} type="button" className={`${artButton} min-w-0 overflow-hidden !p-1`}
          aria-label={`Frammento ${tileNumber(id)}`} aria-pressed={selected === id} disabled={disabled}
          onClick={() => setSelected(selected === id ? '' : id)}>
          <img src={tileSrc(id)} alt="" className="mx-auto h-28 w-full object-contain @min-[40rem]:h-[min(16dvh,8rem)]" />
          <span className="text-xs">{tileNumber(id)}{slots.includes(id) && ' ✓'}</span>
        </button>)}
      </div>
    </div>}
    <div className={`mx-auto grid w-full max-w-3xl grid-cols-5 items-stretch ${readonly ? '' : '@min-[40rem]:col-start-1 @min-[40rem]:row-start-1'}`}
      role="group" aria-label={readonly ? 'Opera ricostruita' : 'Ricostruzione dell’opera'}>
      {slots.map((id, index) => {
        const art = id
          ? <img src={tileSrc(id)} alt="" className="block h-auto w-full" />
          : <span className="m-auto">{index + 1}</span>
        return readonly ? <div key={index}>{art}</div>
          : <button key={index} type="button" aria-label={`Posizione ${index + 1}${id ? `, frammento ${tileNumber(id)}` : ', libera'}`}
              className={`grid min-h-24 border-y border-slate-600 bg-slate-950 text-xs first:border-l last:border-r ${id ? '' : 'border-r'}`}
              disabled={disabled || (!selected && !id)} onClick={() => {
                if (!selected) {
                  setSelected(id)
                  return
                }
                onChange(assignArtSlot(slots, index, selected))
                setSelected('')
              }}>{art}</button>
      })}
    </div>
  </div>
}

export function ImagePointRoundInput({ round, value, onChange, disabled, actions }) {
  const [guides, setGuides] = useState([])
  const [guideMode, setGuideMode] = useState(false)
  const [start, setStart] = useState(null)
  const image = round.assets[0]
  const point = value.length === 2 ? value : null

  function place(event) {
    if (event.detail === 0) return
    const next = artPointFromEvent(event)
    if (!guideMode) onChange(next)
    else if (!start) setStart(next)
    else {
      setGuides([...guides, [start, next]])
      setStart(null)
    }
  }

  const ruler = round.art.tool === 'ruler'
  return <div className={`${artColumns} @min-[40rem]:grid-rows-[auto_1fr]`}>
    {ruler && <div className="flex flex-wrap gap-2 @min-[40rem]:col-start-2 @min-[40rem]:row-start-1">
      <button type="button" className={artButton} aria-pressed={guideMode} disabled={disabled} onClick={() => {
        setGuideMode(!guideMode)
        setStart(null)
      }}>{guideMode ? 'Passa al punto di fuga' : 'Usa il righello'}</button>
      <button type="button" className={artButton} disabled={disabled || (!guides.length && !start)}
        onClick={() => { setGuides([]); setStart(null) }}>Cancella le linee</button>
      {guideMode && <p role="status" className="self-center text-sm">{start ? 'Indica il secondo punto.' : 'Indica il primo punto.'}</p>}
    </div>}
    <button className="relative mx-auto block w-fit max-w-full overflow-hidden rounded-xl @min-[40rem]:col-start-1 @min-[40rem]:row-span-2 @min-[40rem]:row-start-1" type="button" disabled={disabled}
      onClick={place} aria-label={guideMode ? 'Traccia una linea sul dipinto' : 'Scegli un punto sul dipinto'}>
      <img className="max-h-[55dvh] w-auto max-w-full" src={image.src} alt={image.alt} />
      {guides.length > 0 && <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        {guides.map(([[x, y], [toX, toY]], index) => <line key={index}
          x1={x - 30 * (toX - x)} y1={y - 30 * (toY - y)} x2={x + 30 * (toX - x)} y2={y + 30 * (toY - y)}
          stroke="#fef3c7" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
      </svg>}
      {start && <span className={`${artMarker} pointer-events-none !size-4`} style={positionStyle(start)} />}
      {point && (round.art.tool === 'lantern'
        ? <span className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(circle at ${point[0] * 100}% ${point[1] * 100}%, #ffd077a0, transparent 30%)` }} />
        : <span className={`${artMarker} pointer-events-none !size-5`} style={positionStyle(point)}>+</span>)}
    </button>
    <div className={`space-y-3 @min-[40rem]:col-start-2 ${ruler ? '@min-[40rem]:row-start-2' : '@min-[40rem]:row-start-1'}`}>
      <details className="text-sm text-cyan-100">
        <summary className="min-h-8 cursor-pointer">Regola il punto con i cursori</summary>
        {['Orizzontale', 'Verticale'].map((label, index) => <label key={label} className="flex gap-3">
          {label}<input className="min-w-0 flex-1 accent-cyan-300" type="range" min="0" max="1" step=".01" disabled={disabled} value={point?.[index] ?? .5}
            onChange={(event) => onChange([0, 1].map((axis) => axis === index ? Number(event.target.value) : point?.[axis] ?? .5))} />
        </label>)}
      </details>
      {actions}
    </div>
  </div>
}

export function ImagePointSolution({ round, value }) {
  const [original, setOriginal] = useState(true)
  const ruler = round.art.tool === 'ruler'
  const image = !ruler && original ? round.solutionAssets[0] : round.assets[0]
  return <div className="mt-4 space-y-3">
    {!ruler && <button className={artButton} type="button" onClick={() => setOriginal(!original)}>
      {original ? 'Mostra il dipinto della prova' : 'Mostra l’originale'}
    </button>}
    <figure className="relative mx-auto w-fit max-w-full">
      <img className="max-h-[55dvh] w-auto max-w-full rounded-xl" src={image.src} alt={image.alt} />
      {ruler && <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        {[[.02, .10], [.02, .43], [.98, .10], [.98, .43]].map(([x, y]) =>
          <line key={`${x}-${y}`} x1={x} y1={y} x2=".5" y2=".46" stroke="#fef3c7" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
      </svg>}
      {value.length === 2 && <span className={`${artMarker} !size-5`} aria-label="Punto scelto" style={positionStyle(value)}>+</span>}
    </figure>
  </div>
}
