import ResultModal from '../../music-room/ResultModal.jsx'
import TimedObservation from './TimedObservation.jsx'
import ChallengeAssetGallery from './ChallengeAssetGallery.jsx'
import ProgressiveClueBoard from './ProgressiveClueBoard.jsx'
import DupeRoundChoices from './DupeRoundChoices.jsx'
import CultureRoundQuestion from './CultureRoundQuestion.jsx'
import ReorderableList from './ReorderableList.jsx'
import FaceViewPairing from './FaceViewPairing.jsx'
import { ImagePointRoundInput, ImagePointSolution, RestorationRoundInput, ShadowRoundInput } from './ArtRoundInput.jsx'
import { ArtWorkbench } from './ArtGameControls.jsx'
import { literaryRounds } from './literaryRounds.js'
import './round-games.css'
import { evaluateVisualRound, reconcileVisualTimelineOrder } from '../../../lib/visualChallengeRules.js'
import { hasAllArtSlots, restorationSlots, shadowTourFinished } from '../../../lib/artGames.js'

const buttonClass = 'rounded-full border border-cyan-300/40 px-5 py-3 text-cyan-100 disabled:opacity-50'

/** Round confirmations lock drafts; the existing session pays only at completion. */
export default function SequentialRoundChallenge({ challenge, draftAnswer, challengeState,
  onDraftAnswerChange, onChallengeStateChange, onSubmit, disabled, roundFeedback, onRoundFeedback, onRoundFeedbackClose,
  isResolved = false, onReview, onBuyArtHint, credits, isMusicEnabled }) {
  // Locked rounds persist for review. They must not reopen an intermediate
  // dialog after the parent has already evaluated the entire challenge.
  if (isResolved) {
    return <section className="space-y-4 rounded-2xl border border-cyan-300/20 bg-cyan-400/5 p-5">
      <h3 className="text-xl font-semibold text-white">Prova conclusa</h3>
      <p className="text-sm leading-6 text-slate-300">Le risposte sono state registrate. Puoi consultare il risultato o scegliere un altro gioco dalla mappa.</p>
      {onReview ? <button className={buttonClass} type="button" onClick={onReview}>Rivedi risultato</button> : null}
    </section>
  }
  const palette = challenge.type === 'memory_palette'
  const progressive = challenge.type === 'progressive_clue_rounds'
  const dupe = challenge.quizSubType === 'dupe_original'
  const rounds = challenge.rounds
  const index = Math.min(draftAnswer.roundCursor ?? 0, rounds.length - 1)
  const round = rounds[index]
  const field = palette ? 'memoryPaletteSelections' : progressive ? 'progressiveClueAnswers' : 'multiRoundAnswers'
  const answers = draftAnswer[field] ?? {}
  const locked = draftAnswer.lockedRounds?.[round.id]
  const multipleSelect = round.mode === 'multiple_select'
  const textFields = round.mode === 'text_fields'
  const classification = round.mode === 'classification'
  const faceViews = classification && round.art?.faceViews
  const ordering = round.mode === 'ordering'
  const restoration = round.mode === 'restoration'
  const imagePoint = round.mode === 'image_point'
  const shadow = challenge.artGame === 'shadows'
  const answer = locked ? locked.answer : answers[round.id]
  const value = restoration ? restorationSlots(round, answer) : ordering
    ? reconcileVisualTimelineOrder(Array.isArray(answer) ? answer : draftAnswer.roundChoiceOrders?.[round.id] ?? [], round.choices.map((choice) => choice.id))
    : palette || multipleSelect || textFields || classification || imagePoint
    ? (Array.isArray(answer) ? answer : [])
    : (typeof answer === 'string' ? answer : '')
  const visible = challengeState.progressiveClueVisibleCounts?.[round.id] ?? challenge.initialVisibleClues ?? 1
  const result = locked ? evaluateVisualRound(challenge, round, locked.answer, locked.visibleCount) : null
  const artRoom = challenge.id.startsWith('am-')
  const rouen = challenge.id === 'am-artisti' && round.id === 'in5'
  const completePassage = challenge.quizSubType === 'am-completa-testo' && round.prompt.includes('____')
  const [beforeBlank, afterBlank] = completePassage ? round.prompt.split('____') : []
  const finalScore = artRoom && locked && index === rounds.length - 1
    ? rounds.filter((entry) => {
        const confirmed = draftAnswer.lockedRounds[entry.id]
        return confirmed && evaluateVisualRound(challenge, entry, confirmed.answer, confirmed.visibleCount).isCorrect
      }).length
    : null
  const choices = palette ? round.colors.map((color) => ({ id: color.id, colorHex: color.hex })) : round.choices ?? []
  const ids = draftAnswer.roundChoiceOrders?.[round.id] ?? choices.map((c) => c.id)
  const orderedChoices = rouen ? choices : [...new Set([...ids, ...choices.map((choice) => choice.id)])]
    .map((id) => choices.find((choice) => choice.id === id)).filter(Boolean)
  const selectionLimit = multipleSelect ? round.correctChoiceIds.length : 0
  const hasAnswer = restoration ? hasAllArtSlots(value, choices.map(({ id }) => id), round.correctOrder.length)
    : imagePoint ? value.length === 2 && value.every(Number.isFinite)
    : classification
    ? round.answerFields.every((_, i) => choices.some((choice) => choice.id === value[i]))
    : textFields
    ? round.answerFields.every((_, i) => Boolean(value[i]?.trim()))
    : ordering ? value.length === choices.length
    : round.art?.previousQuestion ? choices.some(({ id }) => id === value)
    : Array.isArray(value)
      ? value.length === (palette ? round.correctColorIds.length : selectionLimit)
      : Boolean(value.trim())

  function change(value) {
    if (disabled || locked) return
    onDraftAnswerChange({ [field]: { ...answers, [round.id]: value } })
  }

  function selectChoice(choiceId) {
    if (multipleSelect) {
      change(value.includes(choiceId) ? value.filter((id) => id !== choiceId) : [...value, choiceId])
    } else {
      change(palette ? [choiceId] : choiceId)
    }
  }

  function moveChoice(sourceIndex, targetIndex) {
    const nextOrder = [...value]
    const [moved] = nextOrder.splice(sourceIndex, 1)
    nextOrder.splice(targetIndex, 0, moved)
    change(nextOrder)
  }

  function confirm(event) {
    event.preventDefault()
    if (disabled || locked || !hasAnswer || (shadow && !shadowTourFinished(challengeState, round.id))) return
    onRoundFeedback?.(evaluateVisualRound(challenge, round, value, visible).isCorrect)
    onDraftAnswerChange({ lockedRounds: {
      ...draftAnswer.lockedRounds, [round.id]: { answer: value, visibleCount: visible },
    } })
  }

  const clueCost = progressive && artRoom ? challenge.artHintCost * visible : challenge.artHintCost
  function revealClue() {
    if (disabled || locked || (clueCost && !onBuyArtHint?.(clueCost, 'Acquisto indizio'))) return
    onChallengeStateChange({ progressiveClueVisibleCounts: {
      ...challengeState.progressiveClueVisibleCounts, [round.id]: visible + 1,
    } })
  }

  const illustratedArtRound = !rouen && artRoom && !dupe && !shadow && !imagePoint && !round.displaySeconds && Boolean(round.assets?.length)
  const evidence = rouen ? <div className="rouen-triptych" aria-label="Tre versioni della cattedrale di Rouen">
    {round.assets.map((asset) =>
      <ChallengeAssetGallery key={asset.id} compact assets={[asset]} imageClassName="rouen-image" />)}
  </div> : <>
    {!dupe && !shadow && !imagePoint && <ChallengeAssetGallery key={`${round.id}-answer`}
      assets={round.displaySeconds ? round.answerAssets : round.assets}
      compact={illustratedArtRound} imageClassName={illustratedArtRound ? 'h-[min(44dvh,26rem)] object-contain' : ''} />}
    {round.answerAssets?.length > 0 && !round.displaySeconds && <details className="text-sm text-cyan-100">
      <summary className="min-h-8 cursor-pointer">Confronta le altre versioni</summary>
      <ChallengeAssetGallery compact assets={round.answerAssets} />
    </details>}
  </>
  const submitRow = <div className="round-submit-row">
    {artRoom ? <p role="status">{hasAnswer ? 'La conferma è definitiva.' : dupe ? 'Scegli l’originale.'
      : restoration ? 'Completa il restauro.' : imagePoint ? 'Indica la posizione sul dipinto.'
      : faceViews ? 'Abbina entrambi i tratti.' : textFields ? 'Completa entrambi i nomi.' : round.mode === 'free_text' ? 'Scrivi la risposta.'
      : multipleSelect ? `Scegli ${selectionLimit} risposte.` : 'Scegli una risposta.'}</p> :
    <p role="status">{hasAnswer ? dupe ? `Hai scelto ${choices.find((choice) => choice.id === value)?.text} come originale.` : 'Risposta pronta per la conferma.' : dupe ? 'Seleziona la versione che ritieni originale.' : 'Scegli o scrivi una risposta per continuare.'}<small>La risposta confermata è definitiva.</small></p>}
    <button className="round-confirm" disabled={disabled || !hasAnswer} type="submit">Conferma risposta <span aria-hidden="true">→</span></button>
  </div>
  const response = <>
      {progressive ? <ProgressiveClueBoard challenge={challenge} round={round} visible={visible} value={value} disabled={disabled}
        clueCost={clueCost} hintUnavailable={clueCost > credits}
        onChange={change} onReveal={revealClue} /> : shadow ? <ShadowRoundInput key={round.id} {...{ challenge, round, draftAnswer, challengeState,
          onChallengeStateChange, onDraftAnswerChange, onBuyArtHint, isMusicEnabled, credits, value, disabled }}
          onChange={change} /> : restoration ? <RestorationRoundInput key={round.id} round={round} value={value}
          order={orderedChoices.map(({ id }) => id)} onChange={change} disabled={disabled} />
        : imagePoint ? <ImagePointRoundInput key={round.id} round={round} value={value} onChange={change} disabled={disabled} actions={submitRow} />
        : dupe ? <DupeRoundChoices challenge={challenge} round={round} value={value} disabled={disabled} onChange={change} /> : textFields ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {round.answerFields.map((entry, index) => <label key={entry.id} className="round-answer-label block">
            {entry.label}
            <input className="round-text-input mt-2" autoComplete="off" disabled={disabled} value={value[index] ?? ''}
              onChange={(event) => change(round.answerFields.map((_, i) => i === index ? event.target.value : value[i] ?? ''))} />
          </label>)}
        </div>
      ) : faceViews ? <FaceViewPairing key={round.id} fields={round.answerFields} directions={choices}
        value={value} onChange={change} disabled={disabled} /> : classification ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {round.answerFields.map((entry, index) => <fieldset key={entry.id} disabled={disabled} className="rounded-xl border border-slate-700 bg-slate-950/60 p-4">
            <legend className="px-2 font-semibold text-white">{entry.label}</legend>
            <div className="grid grid-cols-2 gap-2">
              {choices.map((choice) => <label key={choice.id} className={`round-option !rounded-lg !p-2 ${value[index] === choice.id ? 'is-selected' : ''}`}>
                <input type="radio" name={`${challenge.id}-${round.id}-${entry.id}`} checked={value[index] === choice.id}
                  onChange={() => change(round.answerFields.map((_, i) => i === index ? choice.id : value[i] ?? ''))} />
                <span className="text-sm">{choice.text}</span>
              </label>)}
            </div>
          </fieldset>)}
        </div>
      ) : ordering ? (
        <ReorderableList items={value.map((id) => ({ id, label: choices.find((choice) => choice.id === id).text }))}
          disabled={disabled} onMove={moveChoice} />
      ) : palette || round.mode !== 'free_text' ? (
        <fieldset disabled={disabled} className={multipleSelect || choices.some((choice) => choice.assets?.length) ? 'round-options sm:grid-cols-2' : 'round-options'}
          aria-label={multipleSelect ? `Scegli ${selectionLimit} simboli` : 'Scegli la risposta'}>
          {orderedChoices.map((choice, i) => {
            const selected = palette || multipleSelect ? value.includes(choice.id) : value === choice.id
            return <label key={choice.id} className={`round-option ${selected ? 'is-selected' : ''}`}>
              <input type={multipleSelect ? 'checkbox' : 'radio'} name={`${challenge.id}-${round.id}`} checked={selected}
                disabled={multipleSelect && !selected && value.length >= selectionLimit}
                onChange={() => selectChoice(choice.id)} />
              {choice.imageSrc ? <img src={choice.imageSrc} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-slate-950/60 object-contain" /> : null}
              {choice.assets?.length ? <span className="flex shrink-0 gap-1">
                {choice.assets.map((asset) => <img key={asset.id} src={asset.src} alt="" className="h-14 w-14 rounded-lg bg-slate-950/60 object-contain" />)}
              </span> : null}
              {choice.colorHex ? <span className="h-16 flex-1 rounded border border-white/25" style={{ backgroundColor: choice.colorHex }} /> : null}
              <span className="text-white">{choice.colorHex ? String.fromCharCode(65 + i) : choice.text}</span>
            </label>
          })}
        </fieldset>
      ) : <label className="round-answer-label block">La tua risposta
        <input className="round-text-input mt-2"
          autoComplete="off" disabled={disabled} value={value} onChange={(e) => change(e.target.value)} />
      </label>}
      {challenge.id === 'am-miti-dipinti' && visible > 1 && <p role="status" className="font-serif text-lg italic text-amber-100">{round.art?.hint}</p>}
      {!progressive && !shadow && !imagePoint && submitRow}
  </>

  const LiteraryRound = literaryRounds[challenge.quizSubType]
  const question = LiteraryRound ? <>
    <LiteraryRound key={round.id} round={round} choices={orderedChoices} value={value} disabled={disabled} onChange={change} />
    {submitRow}
  </> : challenge.quizSubType === 'general_culture' ? <CultureRoundQuestion challenge={challenge} round={round} choices={orderedChoices}
    value={value} disabled={disabled} onChange={change} hintRevealed={visible > 1} /> : (
    <div className={`space-y-5 ${rouen ? 'rouen-study' : ''} ${artRoom ? 'lg:space-y-3' : ''} ${artRoom && !illustratedArtRound && !dupe && !progressive && !shadow && !imagePoint && !restoration && !rouen ? 'max-w-3xl' : ''}`}>
      {!progressive && round.title ? <h4 className="text-lg font-semibold text-white">{round.title}</h4> : null}
      {!progressive ? <p className="whitespace-pre-line text-lg text-white">
        {completePassage ? <>{beforeBlank}<span aria-label="parole mancanti">____</span>{afterBlank}</> : round.prompt || 'Quale brand riconosci?'}
      </p> : null}
      {round.questionNote ? <p className="text-sm text-slate-300">{round.questionNote}</p> : null}
      {illustratedArtRound ? <ArtWorkbench artwork={<div className="space-y-3">{evidence}</div>}>{response}</ArtWorkbench> : <>{evidence}{response}</>}
    </div>
  )
  const visualSolution = result?.previousQuestion ? null : restoration ? <RestorationRoundInput round={round} value={round.correctOrder} readonly />
    : imagePoint ? <ImagePointSolution key={round.id} round={round} value={value} />
    : artRoom && round.solutionAssets?.length ? <ChallengeAssetGallery key={`${round.id}-solution`}
      compact assets={round.solutionAssets} imageClassName="h-[min(40dvh,23rem)] object-contain" /> : null

  return <form className={`sequential-game space-y-5 ${artRoom ? 'lg:space-y-3' : ''}`} onSubmit={locked ? (event) => event.preventDefault() : confirm}>
    <header className="round-game-header">
      <div>{!artRoom && <p className="round-eyebrow">{progressive ? 'Vetrina segreta' : dupe ? 'Occhio all’originale' : 'La tua sfida'}</p>}
        <h3 className="text-xl font-semibold text-white sm:text-2xl">{challenge.title || challenge.prompt}</h3>
        <p className="round-game-description">{challenge.prompt}</p></div>
      <div className="round-goal"><strong>{challenge.minimumCorrectRounds}<span> / {rounds.length}</span></strong><small>corrette per superare la prova</small></div>
    </header>
    <div className={`round-progress ${artRoom ? 'lg:!pb-2' : ''}`}><span>Round <strong>{index + 1}</strong> di {rounds.length}</span>
      <ol aria-label="Avanzamento dei round">{rounds.map((entry, i) => <li key={entry.id} aria-current={i === index ? 'step' : undefined} className={i === index ? 'is-current' : draftAnswer.lockedRounds?.[entry.id] ? 'is-complete' : ''}><span className="sr-only">Round {i + 1}{draftAnswer.lockedRounds?.[entry.id] ? ', confermato' : ''}</span></li>)}</ol>
    </div>
    {locked ? <ResultModal isOpen={!roundFeedback?.hidden} feedback={{
      isCorrect: result.isCorrect,
      title: result.isCorrect ? 'Risposta corretta' : 'Risposta sbagliata',
      message: faceViews && !result.previousQuestion ? '' : artRoom ? result.solution : `Soluzione: ${result.solution}${round.explanation ? `. ${round.explanation}` : ''}`,
      explanation: artRoom ? (result.previousQuestion ? result.explanation : round.explanation) : null,
      solutionLines: result.fieldResults?.map(({ label, expected, isCorrect }) =>
        `${label}: ${expected} (${isCorrect ? 'corretto' : 'errato'})`),
    }} showMetrics={false} focusSolution={artRoom} disabled={disabled}
      visualSolution={visualSolution}
      characterComment={roundFeedback?.characterComment}
      spiderImageSrc={roundFeedback?.spiderImageSrc}
      flyingInsectImageSrcs={roundFeedback?.flyingInsectImageSrcs}
      fearEffectKey={roundFeedback?.fearEffectKey}
      continueLabel={index < rounds.length - 1 ? 'Round successivo' : 'Continua'}
      onContinue={(event) => {
        onRoundFeedbackClose?.()
        if (index < rounds.length - 1) onDraftAnswerChange({ roundCursor: index + 1 })
        else onSubmit(event, { continueToNext: true })
      }}>
      {completePassage ? <blockquote className="mt-4 whitespace-pre-line text-slate-100">
        {beforeBlank}<mark className="rounded bg-amber-200 px-1 text-slate-950">{result.solution}</mark>{afterBlank}
      </blockquote> : null}
      {finalScore !== null ? <p className="mt-4 font-semibold text-slate-100">
        {finalScore >= challenge.minimumCorrectRounds ? 'Prova superata' : 'Prova non superata'} · {finalScore}/{rounds.length} risposte corrette
      </p> : null}
      {!artRoom && round.solutionAssets?.length > 0 && <div className="mt-4">
        <ChallengeAssetGallery key={`${round.id}-solution`} assets={round.solutionAssets} />
      </div>}
    </ResultModal> : round.displaySeconds ? <TimedObservation key={round.id} round={round} challengeState={challengeState}
      onChallengeStateChange={onChallengeStateChange} disabled={disabled}>{question}</TimedObservation> : question}
  </form>
}
