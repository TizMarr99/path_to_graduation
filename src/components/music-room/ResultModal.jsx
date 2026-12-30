import { useCallback } from 'react'
import { createPortal } from 'react-dom'
import SpiderErrorOverlay from './SpiderErrorOverlay.jsx'
import FlyingInsectsErrorOverlay from './FlyingInsectsErrorOverlay.jsx'

const metricFormatter = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 2,
})

function formatMetricValue(value) {
  return metricFormatter.format(typeof value === 'number' ? value : 0)
}

function ResultModal({
  children,
  visualSolution,
  showMetrics = true,
  focusSolution = false,
  continueLabel = 'Continua',
  isOpen,
  feedback,
  mode = 'fresh',
  rewardNotice,
  awardedCredits,
  creditReward,
  onClose,
  onContinue,
  disabled,
  characterComment,
  errorImageSrc,
  errorOpacity,
  spiderImageSrc,
  flyingInsectImageSrcs,
  fearEffectKey,
}) {
  const focusHeading = useCallback((heading) => heading?.focus({ preventScroll: true }), [])
  if (!isOpen || !feedback) {
    return null
  }

  const hasSolutionContent = Boolean(feedback.message) || Boolean(feedback.solutionLines?.length)
  const isHistoryMode = mode === 'history'
  const character = characterComment?.character
  const scoreEarned = typeof feedback.scoreEarned === 'number' ? feedback.scoreEarned : 0
  const maxScore = typeof feedback.maxScore === 'number' ? feedback.maxScore : 0
  const resolvedAwardedCredits = typeof awardedCredits === 'number' ? awardedCredits : 0
  const resolvedCreditReward = typeof creditReward === 'number' ? creditReward : resolvedAwardedCredits
  const isSilver = character?.tone === 'silver'
  const accentName = isSilver ? 'text-stone-300' : 'text-amber-300'
  const accentLine = isSilver ? 'bg-stone-400/40' : 'bg-amber-300/40'
  const panelTone = feedback.isCorrect
    ? 'border-emerald-300/20 bg-emerald-500/8'
    : 'border-white/10 bg-slate-950/40'

  const footerParts = [
    `Punteggio: ${formatMetricValue(scoreEarned)}/${formatMetricValue(maxScore)}`,
    typeof feedback.bonusCredits === 'number'
      ? `Crediti: ${formatMetricValue(resolvedAwardedCredits - feedback.bonusCredits)}/${formatMetricValue(resolvedCreditReward)} + ${formatMetricValue(feedback.bonusCredits)} bonus = ${formatMetricValue(resolvedAwardedCredits)} 🪙`
      : `Crediti: ${formatMetricValue(resolvedAwardedCredits)}/${formatMetricValue(resolvedCreditReward)} 🪙`,
  ]

  return createPortal(
    <div
      aria-modal="true"
      data-art-result={focusSolution ? (feedback.isCorrect ? 'correct' : 'error') : undefined}
      className={`fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/92 px-4 py-6 ${visualSolution ? 'lg:pb-20' : ''}`}
      role="dialog"
    >
      {!feedback.isCorrect && !isHistoryMode && flyingInsectImageSrcs?.length ? (
        <FlyingInsectsErrorOverlay key={fearEffectKey} sources={flyingInsectImageSrcs} />
      ) : !feedback.isCorrect && !isHistoryMode && spiderImageSrc ? (
        <SpiderErrorOverlay key={fearEffectKey} src={spiderImageSrc} />
      ) : null}
      {!feedback.isCorrect && errorImageSrc ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 flex w-[42vw] max-w-[40rem] items-center justify-end pr-3 select-none sm:pr-6 lg:pr-10"
          style={{ opacity: errorOpacity ?? 0.45 }}
        >
          <img
            alt=""
            className="error-image-reveal block h-[72vh] max-h-[580px] w-auto object-contain"
            src={errorImageSrc}
          />
        </div>
      ) : null}

      <div
        className={[
          focusSolution ? 'gallery-sheet' : '',
          'relative z-10 max-h-[90dvh] overflow-y-auto flex w-full max-w-2xl flex-col rounded-[2rem] border p-6 shadow-[0_0_90px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:p-7',
          visualSolution ? 'lg:max-h-[calc(100dvh-6.5rem)] lg:max-w-5xl' : '',
          spiderImageSrc || flyingInsectImageSrcs?.length ? '!bg-slate-950' : '',
          feedback.isCorrect
            ? 'border-emerald-300/30 bg-emerald-500/10'
            : `border-rose-300/25 bg-rose-500/10 ${visualSolution ? '' : 'sm:-translate-x-8 lg:-translate-x-12'}`,
        ].join(' ')}
      >
        {focusSolution && characterComment && character ? <figure className="gallery-voice">
          {character.imageSrc && <img alt="" src={character.imageSrc} />}
          <div><figcaption>{character.name}</figcaption>
            <blockquote>«{characterComment.text}»</blockquote></div>
        </figure> : characterComment && character ? (
          <div className="mb-5 flex items-start gap-4">
            {character.imageSrc ? (
              <div
                className="shrink-0 overflow-hidden rounded-[1rem] border border-white/12"
                style={{ width: '4.5rem', height: '6rem' }}
              >
                <img
                  alt={character.name}
                  className="h-full w-full object-cover object-top"
                  src={character.imageSrc}
                />
              </div>
            ) : null}

            <div className="min-w-0 flex-1 pt-1">
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.32em] text-white/45">
                {character.role}
              </p>
              <p
                className={[
                  'mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em]',
                  accentName,
                ].join(' ')}
              >
                {character.name}
              </p>
              <div className={['my-2 h-px w-8', accentLine].join(' ')} />
              <p className="text-sm leading-6 text-white/88 italic">&ldquo;{characterComment.text}&rdquo;</p>
            </div>
          </div>
        ) : null}

        <h2
          className="text-2xl font-semibold tracking-tight text-white"
          tabIndex={focusSolution ? -1 : undefined}
          ref={focusSolution ? focusHeading : undefined}
        >
          {feedback.title}
        </h2>

        {rewardNotice}
        {hasSolutionContent || visualSolution ? (
          <div className={visualSolution ? 'mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]' : 'mt-5'}>
            {hasSolutionContent && focusSolution ? (
              <div className="gallery-answer">
                {feedback.message && <p>{feedback.message}</p>}
                {feedback.explanation && <p>{feedback.explanation}</p>}
                {feedback.solutionLines?.length > 0 && <ol>
                  {feedback.solutionLines.map((line, i) => <li key={i}>{line}</li>)}
                </ol>}
              </div>
            ) : hasSolutionContent && (
              <div className={`w-full rounded-[1.5rem] border px-5 py-5 ${panelTone}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-200/75">Soluzione</p>
                {feedback.message && <p className="mt-3 text-sm leading-6 text-slate-100/90">{feedback.message}</p>}
                {feedback.solutionLines?.length ? (
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-100/90">
                    {feedback.solutionLines.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                ) : null}
              </div>
            )}
            {visualSolution && <div className="min-w-0 [&>*:first-child]:mt-0">{visualSolution}</div>}
          </div>
        ) : null}

        {children}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-200/75">
            {showMetrics ? footerParts.join(' | ') : ''}
          </p>

          <div className="flex flex-wrap gap-2">
            {!isHistoryMode && onClose ? (
              <button type="button" onClick={onClose} className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white">
                Chiudi
              </button>
            ) : null}
            <button
              className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!isHistoryMode && disabled}
              onClick={isHistoryMode ? onClose : onContinue}
              type="button"
            >
              {isHistoryMode ? 'Chiudi' : continueLabel}
            </button>
          </div>
        </div>
      </div>
    </div>, document.body
  )
}

export default ResultModal
