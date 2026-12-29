import { useState } from 'react'
import ChallengeAssetGallery from '../common/ChallengeAssetGallery.jsx'
import { ArtChoices, ArtGameHeader, ArtText, ArtWorkbench, artButton, artColumns, artMarker } from '../common/ArtGameControls.jsx'
import { canSubmitArtGame, isArtText, positionStyle } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'

const circles = [
  ['I · Limbo', [.55, .132]], ['II', [.45, .215]], ['III', [.67, .282]],
  ['IV · Avari e prodighi', [.47, .348]], ['V · Iracondi e accidiosi', [.52, .476]],
  ['VI · Eretici', [.63, .553]], ['VII · Violenti', [.43, .625]], ['VIII', [.54, .727]], ['IX', [.49, .914]],
]

function InfernoScene({ round, heading, answers, order, onAnswer, onBack, disabled }) {
  const [active, setActive] = useState(null)
  const { hotspots, people } = round.art
  const asset = round.assets[0]
  return <div className="space-y-4">
    <h4 ref={heading} tabIndex={-1} className="text-lg font-semibold">{round.title}</h4>
    <div className={`${artColumns} @min-[40rem]:grid-rows-[auto_1fr]`}>
      <div className="@min-[40rem]:col-start-2 @min-[40rem]:row-start-1">
        <ArtText label="Chi è punito in questo cerchio?" value={answers[0]}
          onChange={(value) => onAnswer(0, value)} disabled={disabled} />
      </div>
      <div className="min-w-0 space-y-3 @min-[40rem]:col-start-1 @min-[40rem]:row-span-2 @min-[40rem]:row-start-1">
        <figure className="relative mx-auto w-fit max-w-full">
          <img className="max-h-[55dvh] w-auto max-w-full rounded-xl" src={asset.src} alt={asset.alt} />
          {hotspots.map((point, index) => <button type="button" key={point.label} className={artMarker}
            style={positionStyle(point.xy)} aria-label={point.label} aria-expanded={active === index}
            onFocus={() => setActive(index)} onMouseEnter={() => setActive(index)} onClick={() => setActive(index)}>
            {index + 1}
          </button>)}
        </figure>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Versi da esplorare">
          {hotspots.map((point, index) => <button key={point.label} type="button" className={artButton}
            aria-pressed={active === index} onClick={() => setActive(index)}>{index + 1}. {point.label}</button>)}
        </div>
        {active !== null && <blockquote className="space-y-3 rounded-xl bg-slate-900 p-4">
          <p className="whitespace-pre-line text-slate-100">{hotspots[active].text}</p>
          {active === 0 && <ArtText label={people.length === 2 ? 'Chi sono queste due anime?' : 'Chi parla?'}
            value={answers[1]} onChange={(value) => onAnswer(1, value)} disabled={disabled} />}
        </blockquote>}
        <ChallengeAssetGallery compact assets={round.assets} imageClassName="sr-only" />
      </div>
      <div className="@container min-w-0 space-y-4 @min-[40rem]:col-start-2 @min-[40rem]:row-start-2">
        <ArtChoices name={round.id} label={round.prompt} choices={round.choices} order={order} value={answers[2]}
          onChange={(value) => onAnswer(2, value)} disabled={disabled} />
        <button className={artButton} type="button" onClick={onBack}>Torna alla voragine</button>
      </div>
    </div>
  </div>
}

export default function InfernoChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const [selected, setSelected] = useState(null)
  const heading = useArtStepFocus(selected?.id)
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const count = (id) => (Array.isArray(answers[id]) ? answers[id].filter(isArtText).length : 0)
  return <section className="round-gallery-game space-y-4">
    <ArtGameHeader challenge={challenge} goal="8/12 punti, con almeno 3 cerchi e 3 personaggi" />
    {selected ? <InfernoScene key={selected.id} round={selected} heading={heading} answers={answers[selected.id] ?? []}
      onBack={() => setSelected(null)} order={draftAnswer.roundChoiceOrders?.[selected.id]} disabled={disabled}
      onAnswer={(index, value) => {
        const next = Array.from({ length: 3 }, (_, i) => i === index ? value : answers[selected.id]?.[i] ?? '')
        onDraftAnswerChange({ multiRoundAnswers: { ...answers, [selected.id]: next } })
      }} /> : <>
      <h4 className="text-lg font-semibold" ref={heading} tabIndex={-1}>Esplora la voragine</h4>
      <ArtWorkbench artwork={<div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-xl">
        <img className="max-h-[45dvh] w-auto max-w-full sm:max-h-[58dvh]" src={challenge.assets[0].src} alt="La voragine dei nove cerchi infernali" />
        {circles.map(([circle, xy]) => {
          const round = challenge.rounds.find((entry) => entry.title === `Cerchio ${circle}`)
          return round
            ? <button type="button" key={circle} className={artMarker} style={positionStyle(xy)}
                tabIndex={-1} aria-label={round.title} onClick={() => setSelected(round)}>{circle}</button>
            : <span key={circle} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-slate-950/90 px-1 text-[10px] text-slate-100 sm:text-xs"
                style={positionStyle(xy)}>{circle}</span>
        })}
      </div>}>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Cerchi da esplorare">
          {challenge.rounds.map((round) => <button key={round.id} type="button" className={artButton} onClick={() => setSelected(round)}>
            {round.title}<span className="block text-xs">{count(round.id)}/3 compilate</span>
          </button>)}
        </div>
        <div className="round-submit-row">
          <p role="status">{challenge.rounds.reduce((sum, round) => sum + count(round.id), 0)}/12 risposte compilate</p>
          <button type="button" className="round-confirm" disabled={disabled || !canSubmitArtGame(challenge, draftAnswer)}
            onClick={onSubmit}>Conferma la discesa</button>
        </div>
      </ArtWorkbench>
    </>}
  </section>
}
