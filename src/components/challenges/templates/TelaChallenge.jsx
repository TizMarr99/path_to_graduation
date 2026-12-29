import { useEffect, useState } from 'react'
import ChallengeAssetGallery from '../common/ChallengeAssetGallery.jsx'
import { ArtGameHeader, ArtStepPicker, ArtText, artButton, artColumns, artMarker } from '../common/ArtGameControls.jsx'
import { assignArtSlot, canSubmitArtGame, isArtText, positionStyle } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'

const tela = '/arte-mito/le-storie/tela/'
const routePoints = [[.444, .5811], [.4108, .4443], [.2617, .3828], [.332, .5029], [.4883, .5098], [.5234, .6514]]

function TelaMap({ slots, onPlace, night = false, arrived = false, selected, disabled }) {
  return <div className="relative mx-auto max-w-3xl overflow-hidden rounded-xl">
    <img className="block h-auto w-full" src={`${tela}tr-07.webp`} alt="Telaio con una possibile rotta da Troia a Itaca" />
    <img className="pointer-events-none absolute inset-0 size-full" src={`${tela}tr-09.svg`} alt="" />
    <span className="absolute rounded bg-slate-950/85 px-1 text-[10px] text-amber-100 sm:text-sm" style={positionStyle([.72, .38])}>Troia</span>
    <span className="absolute rounded bg-slate-950/85 px-1 text-[10px] text-amber-100 sm:text-sm" style={positionStyle([.59, .48])}>Itaca</span>
    {slots.map((piece, index) => piece && <img key={index} className="pointer-events-none absolute inset-0 size-full"
      src={`${tela}tr-${10 + index}.svg`} alt="" />)}
    {night && <img className="pointer-events-none absolute inset-0 size-full" src={`${tela}tr-16.svg`} alt="" />}
    {arrived && <img className="pointer-events-none absolute w-[12%] -translate-x-1/2 -translate-y-1/2"
      style={positionStyle([.608, .57])} src={`${tela}tr-17.svg`} alt="Nave arrivata a Itaca" />}
    {routePoints.map((point, index) => onPlace
      ? <button className={`${artMarker} !size-6 sm:!size-9 ${slots[index] ? '!bg-amber-200 !text-slate-950' : ''}`}
          key={index} type="button" style={positionStyle(point)} tabIndex={-1}
          aria-label={`Colloca il frammento alla tappa ${index + 1}`} disabled={disabled || !selected}
          onClick={() => onPlace(index)}>{index + 1}</button>
      : <span className={`${artMarker} !size-6 sm:!size-9`} key={index} style={positionStyle(point)}>{index + 1}</span>)}
  </div>
}

export default function TelaChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const slots = draftAnswer.orderedItemIds?.length === challenge.rounds.length
    ? draftAnswer.orderedItemIds : challenge.rounds.map(() => '')
  const [routeOpen, setRouteOpen] = useState(() => slots.some(Boolean))
  const [selected, setSelected] = useState('')
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const filled = challenge.rounds.filter((round) => isArtText(answers[round.id])).length
  const order = draftAnswer.artPieceOrder ?? challenge.rounds.map(({ id }) => id)
  const rounds = order.map((id) => challenge.rounds.find((round) => round.id === id)).filter(Boolean)
  const [activePiece, setActivePiece] = useState(() => Math.max(0, order.findIndex((id) => !isArtText(answers[id]))))
  const heading = useArtStepFocus(routeOpen ? 'route' : 'questions')

  function place(index) {
    if (disabled || !selected) return
    onDraftAnswerChange({ orderedItemIds: assignArtSlot(slots, index, selected) })
    setSelected('')
  }

  function renderAnswer(round) {
    return <ArtText label={round.prompt} disabled={disabled} value={answers[round.id]}
      onChange={(answer) => onDraftAnswerChange({ multiRoundAnswers: { ...answers, [round.id]: answer } })} />
  }

  return <section className="round-gallery-game space-y-4">
    <ArtGameHeader challenge={challenge} goal="9/12 punti, con almeno 4 risposte esatte" />
    {routeOpen ? <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 ref={heading} tabIndex={-1} className="text-lg font-semibold">Il viaggio verso Itaca</h4>
        <button className={artButton} type="button" onClick={() => setRouteOpen(false)}>Torna alle risposte</button>
      </div>
      <div className={`${artColumns} @min-[40rem]:grid-rows-[auto_1fr]`}>
        <div className="space-y-2 @min-[40rem]:col-start-2 @min-[40rem]:row-start-1">
          <p className="text-sm text-slate-300" role="status">{selected
            ? `Frammento ${order.indexOf(selected) + 1} selezionato. Scegli una tappa.`
            : 'Scegli un frammento e assegnalo a una tappa.'}</p>
          <div className="grid grid-cols-6 gap-1.5 @min-[40rem]:grid-cols-3" role="group" aria-label="Frammenti da collocare">
            {rounds.map((round, index) => <button key={round.id} className={`${artButton} overflow-hidden !p-0.5`}
              type="button" aria-label={`Frammento ${index + 1}`}
              aria-description={slots.includes(round.id) ? `Assegnato alla tappa ${slots.indexOf(round.id) + 1}` : undefined}
              aria-pressed={selected === round.id} disabled={disabled}
              onClick={() => setSelected(selected === round.id ? '' : round.id)}>
              <img className="mx-auto h-9 w-full object-contain sm:h-16" src={round.assets[0].src} alt="" />
              <span className="text-xs">{index + 1}{slots.includes(round.id) && ' ✓'}</span>
            </button>)}
          </div>
        </div>
        <div className="@min-[40rem]:col-start-1 @min-[40rem]:row-span-2 @min-[40rem]:row-start-1">
          <TelaMap slots={slots} onPlace={place} selected={selected} disabled={disabled} />
        </div>
        <div className="space-y-3 @min-[40rem]:col-start-2 @min-[40rem]:row-start-2">
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6 @min-[40rem]:grid-cols-3" aria-label="Tappe della rotta">
            {slots.map((id, index) => {
              const pieceIndex = order.indexOf(id)
              return <li key={index}>
                <button type="button" className={`${artButton} w-full`} disabled={disabled || (!selected && !id)}
                  onClick={() => selected ? place(index) : setSelected(id)}>
                  Tappa {index + 1}<span className="block text-xs">{id ? `Frammento ${pieceIndex + 1}` : 'Libera'}</span>
                  {id && <img className="mx-auto mt-1 hidden h-8 w-full object-contain sm:block" src={rounds[pieceIndex]?.assets[0].src} alt="" />}
                </button>
              </li>
            })}
          </ol>
          <div className="round-submit-row">
            <p role="status">{slots.filter(Boolean).length}/{rounds.length} tappe completate</p>
            <button className="round-confirm" type="button" onClick={onSubmit}
              disabled={disabled || !canSubmitArtGame(challenge, draftAnswer)}>Conferma viaggio</button>
          </div>
        </div>
      </div>
    </> : <>
      <h4 ref={heading} tabIndex={-1} className="text-lg font-semibold">I frammenti della memoria</h4>
      <ArtStepPicker entries={rounds} current={activePiece} onSelect={setActivePiece}
        isFilled={(round) => isArtText(answers[round.id])} label="Frammento" />
      <div className="grid gap-3 md:grid-cols-2 @min-[47rem]:grid-cols-3">
        {rounds.map((round, index) => <article key={round.id}
          className={`round-photo-card !p-3 md:block ${index === activePiece ? '' : 'hidden'} ${isArtText(answers[round.id]) ? 'is-filled' : ''}`}>
          <h5 className="font-semibold text-slate-100">Frammento {index + 1}</h5>
          <ChallengeAssetGallery compact assets={round.assets} imageClassName="aspect-[3/2] max-h-[28dvh] object-contain" zoomContent={renderAnswer(round)} />
          {renderAnswer(round)}
        </article>)}
      </div>
      {activePiece < rounds.length - 1 && <button className={`${artButton} md:hidden`} type="button"
        onClick={() => { setActivePiece(activePiece + 1); heading.current?.focus() }}>Frammento successivo</button>}
      <div className="round-submit-row">
        <p role="status">{filled}/{rounds.length} risposte compilate</p>
        <button className="round-confirm" type="button" disabled={filled !== rounds.length} onClick={() => setRouteOpen(true)}>Apri il telaio</button>
      </div>
    </>}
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
      <TelaMap slots={unwoven ? challenge.correctOrder : submittedOrder.map((id, index) => id === challenge.correctOrder[index] ? id : '')}
        night arrived={unwoven && passed} />
    </div>
    {unwoven && passed && fresh && isMusicEnabled ? <audio autoPlay src="/arte-mito/audio/scafo-ulisse.mp3" /> : null}
    <details className="text-sm text-cyan-100">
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
