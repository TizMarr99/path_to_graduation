import { useState } from 'react'
import ChallengeAssetGallery from '../common/ChallengeAssetGallery.jsx'
import { canSubmitArtGame, identifiedLabels } from '../../../lib/artGames.js'
import useArtStepFocus from '../../../hooks/useArtStepFocus.js'
import './art-labels.css'

function LabelChoices({ round, correction, order, value, onChange, disabled }) {
  const options = correction ? round.art.corrections : round.choices
  const byId = new Map(options.map((choice) => [choice.id, choice.text]))
  const ids = new Set([...(correction ? order ?? [] : []), ...byId.keys()])
  return <fieldset className="museum-label" disabled={disabled}>
    <legend className="sr-only">{round.prompt}</legend>
    <div className="museum-label-heading">
      <span>{correction ? round.art.field + ' da correggere' : 'Scheda di sala'}</span>
      <span>{round.prompt}</span>
    </div>
    {[...ids].filter((id) => byId.has(id)).map((id) => {
      const [field, text] = byId.get(id).split(' · ')
      return <label key={id}>
        <input type="radio" name={round.id} value={id} checked={value === id} onChange={() => onChange(id)} />
        <span>{text && <small>{field}</small>}{text ?? field}</span>
      </label>
    })}
  </fieldset>
}

function ArtworkStrip({ entries, current, onSelect, answers }) {
  if (entries.length < 2) return null
  return <nav className="museum-strip" aria-label="Sfoglia le opere">
    <button type="button" aria-label="Opera precedente" onClick={() => onSelect((current + entries.length - 1) % entries.length)}>‹</button>
    {entries.map((round, index) => <button key={round.id} type="button"
      aria-label={round.prompt + (answers[round.id] ? ', compilata' : ', da compilare')}
      aria-current={index === current ? 'step' : undefined} onClick={() => onSelect(index)}>
      <img src={round.assets[0].src} alt="" />
      {answers[round.id] && <span aria-hidden="true">✓</span>}
    </button>)}
    <button type="button" aria-label="Opera successiva" onClick={() => onSelect((current + 1) % entries.length)}>›</button>
  </nav>
}

export default function ArtLabelsChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const answers = draftAnswer.multiRoundAnswers ?? {}
  const locks = draftAnswer.lockedRounds ?? {}
  const correction = challenge.rounds.every((round) => round.choices.some(({ id }) => id === locks[round.id]?.answer))
  const entries = correction ? identifiedLabels(challenge.rounds, locks) : challenge.rounds
  const [activeCard, setActiveCard] = useState(() => Math.max(0, entries.findIndex(({ id }) => !answers[id])))
  const [review, setReview] = useState(false)
  const heading = useArtStepFocus(correction ? 'correction' : review ? 'review' : 'identify')
  const round = entries[activeCard]
  const count = entries.filter(({ id }) => answers[id]).length
  const ready = correction ? canSubmitArtGame(challenge, draftAnswer) : count === entries.length

  function confirm() {
    if (!ready || disabled) return
    if (correction) return onSubmit()
    if (!review) return setReview(true)
    setActiveCard(0)
    setReview(false)
    onDraftAnswerChange({
      lockedRounds: Object.fromEntries(entries.map(({ id }) => [id, { answer: answers[id], visibleCount: 1 }])),
      multiRoundAnswers: {},
    })
  }

  return <section className="round-gallery-game museum-wall">
    <header>
      <h3 ref={heading} tabIndex={-1} className="font-serif text-2xl">{challenge.title}</h3>
      <p className="text-sm">{review ? 'Controlla i dati che hai segnato. Seleziona un’opera per cambiare la scelta prima di confermare.'
        : correction ? entries.length ? 'Completa i cartellini in cui hai trovato l’errore.'
          : 'Nessun errore individuato. Scopri i cartellini autentici nelle soluzioni.'
        : 'Segna il dato falso in ogni cartellino. Un punto per errore trovato e uno per correzione esatta.'}</p>
    </header>
    {review ? <ol className="museum-review">
      {entries.map((item, index) => <li key={item.id}>
        <button type="button" onClick={() => { setActiveCard(index); setReview(false) }}>
          <img alt={item.prompt} src={item.assets[0].src} />
          <span>{item.choices.find(({ id }) => id === answers[item.id])?.text}</span>
          <small>Modifica</small>
        </button>
      </li>)}
    </ol> : round && <>
      <div className="museum-exhibit">
        <div className="museum-frame">
          <ChallengeAssetGallery compact assets={round.assets} imageClassName="object-contain" />
        </div>
        {correction && <p className="museum-verified text-center font-serif" aria-live="polite">
          {round.choices.filter(({ id }) => id !== round.correctChoiceId).map(({ text }) => text.split(' · ')[1]).join(' · ')}
        </p>}
        <LabelChoices round={round} correction={correction} order={draftAnswer.roundChoiceOrders?.[round.id]}
          value={answers[round.id]} disabled={disabled}
          onChange={(value) => onDraftAnswerChange({ multiRoundAnswers: { ...answers, [round.id]: value } })} />
      </div>
      <ArtworkStrip entries={entries} answers={answers} current={activeCard} onSelect={setActiveCard} />
    </>}
    <footer>
      <span role="status">{entries.length > 0 && `${count}/${entries.length} selezioni · `}Soglia 7/10</span>
      <button type="button" disabled={disabled || !ready} onClick={confirm}>
        {correction ? entries.length ? 'Conferma le correzioni' : 'Vedi soluzioni'
          : review ? 'Conferma le selezioni' : 'Rivedi le selezioni'}
      </button>
    </footer>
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
