import ChallengeAssetGallery from '../common/ChallengeAssetGallery.jsx'
import { canSubmitCartellino, cartellinoAnswers } from '../../../lib/visualChallengeRules.js'
import '../common/round-games.css'

export default function CartellinoChallenge({ challenge, draftAnswer, onDraftAnswerChange, onSubmit, disabled }) {
  const answers = cartellinoAnswers(challenge, draftAnswer)
  const completed = answers.filter(Boolean).length
  const canSubmit = canSubmitCartellino(challenge, draftAnswer)

  function choose(roundId, choiceId) {
    onDraftAnswerChange({ multiRoundAnswers: { ...draftAnswer.multiRoundAnswers, [roundId]: choiceId } })
  }

  return <form className="round-gallery-game space-y-5" onSubmit={onSubmit}>
    <header className="round-game-header">
      <div>
        <h3 className="text-xl font-semibold text-white sm:text-2xl">{challenge.title}</h3>
        <p className="round-game-description">{challenge.prompt}</p>
      </div>
    </header>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {challenge.rounds.map((round, index) => <article key={round.id} className="space-y-3 rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
        <h4 className="text-sm font-semibold text-white">Opera {index + 1}</h4>
        <ChallengeAssetGallery compact assets={round.assets} imageClassName="h-36 w-full bg-slate-950 object-contain" />
        {round.questionNote ? <p className="text-sm text-slate-300">{round.questionNote}</p> : null}
        <fieldset className="grid gap-2" disabled={disabled}>
          <legend className="sr-only">Cartellino dell'opera {index + 1}</legend>
          {round.choices.map((choice) => <label key={choice.id} className={`round-option !rounded-lg !p-3 ${answers[index] === choice.id ? 'is-selected' : ''}`}>
            <input type="radio" name={`${challenge.id}-${round.id}`} checked={answers[index] === choice.id}
              onChange={() => choose(round.id, choice.id)} />
            <span className="text-sm text-white">{choice.text}</span>
          </label>)}
        </fieldset>
      </article>)}
    </div>
    <div className="round-submit-row">
      <p role="status">{completed}/{challenge.rounds.length} cartellini verificati.
        <small>{canSubmit ? 'Puoi confermare la tua selezione.' : 'Indica un titolo, un autore e un museo errati, uno per ciascuna opera.'}</small>
      </p>
      <button className="round-confirm" type="submit" disabled={disabled || !canSubmit}>Conferma i cartellini</button>
    </div>
  </form>
}
