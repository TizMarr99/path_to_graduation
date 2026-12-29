import { useState } from 'react'
import ChallengeAssetGallery from '../common/ChallengeAssetGallery.jsx'
import { ArtChoices, ArtGameHeader, ArtStepPicker, artButton } from '../common/ArtGameControls.jsx'
import { canSubmitArtGame } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'

export default function ArtLabelsChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const locks = draftAnswer.lockedRounds ?? {}
  const complete = challenge.rounds.every((round) => round.choices.some(({ id }) => id === answers[round.id]))
  const correction = challenge.rounds.every((round) => locks[round.id])
  const eligible = correction ? canSubmitArtGame(challenge, draftAnswer) : complete
  const [activeCard, setActiveCard] = useState(() => Math.max(0, challenge.rounds.findIndex(({ id }) => !answers[id])))
  const heading = useArtStepFocus(correction)

  function confirm() {
    if (disabled || correction || !complete) return
    setActiveCard(0)
    onDraftAnswerChange({
      lockedRounds: Object.fromEntries(challenge.rounds.map(({ id }) => [id, { answer: answers[id], visibleCount: 1 }])),
      multiRoundAnswers: {},
    })
  }

  return <section className="round-gallery-game space-y-4">
    <ArtGameHeader challenge={challenge} goal="7/10 punti tra individuazione e correzione" />
    <h4 ref={heading} tabIndex={-1} className="text-lg font-semibold text-slate-100">{correction ? 'Correggi i cartellini' : 'Individua gli errori'}</h4>
    <ArtStepPicker entries={challenge.rounds} current={activeCard} onSelect={setActiveCard}
      isFilled={({ id }) => Boolean(answers[id])} label="Opera" />
    <div className="grid items-start gap-3 md:grid-cols-2 @min-[47rem]:grid-cols-3">
      {challenge.rounds.map((round, index) => <article key={round.id}
        className={`round-photo-card !p-3 md:block ${index === activeCard ? '' : 'hidden'} ${answers[round.id] ? 'is-filled' : ''}`}>
        <h4 className="font-semibold">Opera {index + 1}</h4>
        <ChallengeAssetGallery compact assets={round.assets} imageClassName="h-36 w-full object-contain sm:h-44" />
        <ArtChoices name={round.id} label={correction ? `Correggi ${round.art.field.toLowerCase()}` : 'Individua l’errore'}
          choices={correction ? round.art.corrections : round.choices} disabled={disabled}
          order={correction ? draftAnswer.roundChoiceOrders?.[round.id] : undefined}
          value={answers[round.id]} onChange={(value) => onDraftAnswerChange({ multiRoundAnswers: { ...answers, [round.id]: value } })} />
      </article>)}
    </div>
    {activeCard < challenge.rounds.length - 1 && <button className={`${artButton} md:hidden`} type="button"
      onClick={() => { setActiveCard(activeCard + 1); heading.current?.focus() }}>Opera successiva</button>}
    <div className="round-submit-row">
      <p role="status">{challenge.rounds.filter(({ id }) => answers[id]).length}/{challenge.rounds.length} selezioni</p>
      <button type="button" className="round-confirm" disabled={disabled || !eligible} onClick={correction ? onSubmit : confirm}>
        {correction ? 'Conferma le correzioni' : 'Blocca le individuazioni'}
      </button>
    </div>
  </section>
}

export function ArtLabelsSolution({ challenge }) {
  const manet = challenge.rounds.find(({ id }) => id === 'c2').assets[0]
  const raphael = challenge.rounds.find(({ id }) => id === 'c5').assets[0]
  return <div className="mt-4 grid gap-3 sm:grid-cols-2">
    <ChallengeAssetGallery compact assets={[{ ...manet, caption: 'Colazione sull’erba · Édouard Manet, 1863' }]} />
    <figure>
      <div className="relative">
        <img className="w-full rounded-xl" src={raphael.src} alt="Scuola di Atene di Raffaello" />
        <span className="absolute left-[39.3%] top-[60.3%] h-[18.8%] w-[9.5%] rounded border-2 border-amber-200" aria-hidden="true" />
      </div>
      <figcaption className="mt-2 text-sm text-slate-300">Eraclito ha i tratti di Michelangelo.</figcaption>
    </figure>
  </div>
}
