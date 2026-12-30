import ChallengeAssetGallery from './common/ChallengeAssetGallery.jsx'
import { describePlayerAnswers } from '../../lib/challengeReview.js'
import { renderChallengeOrFallback } from '../../lib/challengeRegistry'
import { getRoomSpeakerLabel } from '../../lib/roomSpeakers'

function ChallengeRenderer({
  challenge,
  disabled,
  draftAnswer,
  challengeState,
  onAudioPlay,
  onChallengeStateChange,
  onDraftAnswerChange,
  onSubmit,
  showHeader = true,
  credits,
  onBuyTime,
  onBuyArtHint,
  isMusicEnabled,
  roundFeedback,
  onRoundFeedback,
  onRoundFeedbackClose,
  isResolved = false,
  onReview,
  savedDraft,
  savedFeedback,
}) {
  if (isResolved) {
    const answers = savedFeedback?.playerAnswers ?? describePlayerAnswers(challenge, savedDraft)
    if (challenge.id.startsWith('am-')) return <section className="gallery-record">
      <h2>{challenge.title}</h2>
      <h3>Le tue risposte</h3>
      {answers.length ? <dl>{answers.map(({ label, answer }, i) => {
        const image = challenge.rounds?.[i]?.assets?.find(asset => asset.kind === 'image')
        if (challenge.artGame === 'illusions') {
          const [discovery, ...second] = answer.split(/\n| \u00b7 /)
          return <div key={i}>
            <dt>{image && <img alt="" src={image.src} />}<span>{label}<br />{challenge.rounds?.[i]?.solutionLabel}</span></dt>
            <dd><span className="block text-xs font-sans text-cyan-100">Figura scelta</span>{discovery || '—'}
              <span className="mt-2 block text-xs font-sans text-cyan-100">Seconda risposta</span>{second.join(' · ') || 'Non raggiunta'}</dd>
          </div>
        }
        return <div key={i}>
          <dt>{image && <img alt="" src={image.src} />}{label}</dt>
          <dd>{answer}</dd>
        </div>
      })}</dl> : <p>Risposte non disponibili in questo salvataggio.</p>}
      <button type="button" className="round-confirm" onClick={onReview}>Rivedi risultato</button>
    </section>
    return (
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{challenge.title}</h2>
        <p className="whitespace-pre-wrap text-slate-300">{challenge.prompt}</p>
        <ChallengeAssetGallery assets={challenge.assets} />
        <h3 className="font-semibold text-white">Le tue risposte</h3>
        {answers.length ? <dl className="grid gap-3 sm:grid-cols-2">
          {answers.map(({ label, answer }) => <div key={label} className="rounded-xl bg-white/5 p-3">
            <dt className="text-sm font-semibold text-cyan-100">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-200">{answer}</dd>
          </div>)}
        </dl> : <p className="text-sm text-slate-400">Risposte non disponibili in questo salvataggio.</p>}
        <button type="button" onClick={onReview} className="rounded-full border border-cyan-300/40 px-4 py-2 text-sm text-cyan-100">
          Rivedi risultato
        </button>
      </section>
    )
  }

  return (
    <div className="space-y-5">
      {showHeader ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300/80">
            {getRoomSpeakerLabel(challenge.speaker)}
          </p>
          <h2 className="mt-3 text-xl font-semibold leading-8 text-white sm:text-2xl">
            {challenge.title || 'Prova della sala'}
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-200/92">{challenge.prompt}</p>
        </div>
      ) : null}

      {showHeader && challenge.introNarration ? (
        <section className="rounded-2xl border border-amber-300/20 bg-amber-300/8 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-100/75">
            {getRoomSpeakerLabel(challenge.speaker)}
          </p>
          <p className="mt-2 text-sm leading-7 text-amber-50/90">{challenge.introNarration}</p>
        </section>
      ) : null}

      {renderChallengeOrFallback(challenge, {
        challenge,
        disabled,
        draftAnswer,
        challengeState,
        onAudioPlay,
        onChallengeStateChange,
        onDraftAnswerChange,
        onSubmit,
        credits,
        onBuyTime,
        onBuyArtHint,
        isMusicEnabled,
        roundFeedback,
        onRoundFeedback,
        onRoundFeedbackClose,
        isResolved,
        onReview,
      })}
    </div>
  )
}

export default ChallengeRenderer
