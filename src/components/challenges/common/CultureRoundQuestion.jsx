import PantheonSolids from './PantheonSolids.jsx'
import ChallengeAssetGallery from './ChallengeAssetGallery.jsx'

/** Keep the shared round evaluation and draft; adapt only the question layout. */
export default function CultureRoundQuestion({ challenge, round, choices, value, disabled, onChange,
  hintRevealed }) {
  const open = round.mode === 'free_text'
  const hasImage = round.assets?.some((asset) => asset.kind === 'image')
  const colors = !open && choices.length > 0 && choices.every((choice) => choice.colorHex)
  const hasAnswer = Boolean(value.trim())
  const artRoom = challenge.id === 'am-cultura'
  const pantheon = artRoom && round.id === 'a1'
  return <div className={`culture-question ${hasImage ? 'has-image' : ''}`}>
    {hasImage ? <section className="culture-evidence" aria-label="Foto da osservare">
      <p className="round-eyebrow">{pantheon && hintRevealed ? 'Sezione della rotonda' : 'Osserva da vicino'}</p>
      {round.assets.length === 3 ? <div className="grid grid-cols-3 gap-1">
        {round.assets.map((asset) => <ChallengeAssetGallery key={asset.id} compact assets={[asset]}
          imageClassName="h-36 w-full bg-slate-950 object-contain sm:h-52" />)}
      </div> : <ChallengeAssetGallery compact assets={pantheon && hintRevealed ? round.art.hintAssets : round.assets} imageClassName={`culture-photo w-full object-contain ${artRoom ? '' : 'bg-slate-950'}`} />}
    </section> : null}
    <section className="culture-answer">
      <p className="round-eyebrow">{pantheon ? 'Il Pantheon di Roma' : open ? 'Riconosci e scrivi' : colors ? 'Scegli il campione' : 'Scegli una risposta'}</p>
      <h4>{round.prompt}</h4>
      {round.questionNote ? <p className="culture-instruction">{round.questionNote}</p> : null}
      {!pantheon && <p className="culture-instruction">{open ? (artRoom ? 'Scrivi la tua risposta, poi conferma.' : 'Scrivi il nome che riconosci nella foto.') : 'Seleziona una sola opzione, poi conferma.'}</p>}
      {!pantheon && hintRevealed && (round.art?.hint || round.art?.hintAssets) ? <div role="status" className="space-y-2 text-sm text-amber-100">
        {round.art.hint && <p>{round.art.hint}</p>}
        <ChallengeAssetGallery compact assets={round.art.hintAssets} />
      </div> : null}
      {pantheon ? <PantheonSolids value={value} onChange={onChange} disabled={disabled} /> : open ? <label className="round-answer-label block">La tua risposta
        <input className="round-text-input mt-2" autoComplete="off" placeholder="Scrivi la tua risposta…" disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} />
      </label> : <fieldset className={`culture-options ${colors ? 'has-colors' : ''}`} disabled={disabled}>
        <legend className="sr-only">{round.prompt}</legend>
        {choices.map((choice, i) => <label key={choice.id} className={`culture-option ${value === choice.id ? 'is-selected' : ''}`}>
          {choice.imageSrc ? <img src={choice.imageSrc} alt={artRoom ? "" : choice.text} className="h-28 w-full rounded object-contain" /> : null}
          {colors ? <span className="culture-color" aria-hidden="true" style={{ backgroundColor: choice.colorHex }} /> : null}
          <span className="culture-choice-text"><input type="radio" name={`${challenge.id}-${round.id}`} value={choice.id} checked={value === choice.id} onChange={() => onChange(choice.id)} />
            <span>{colors ? `Campione ${String.fromCharCode(65 + i)}` : choice.text}</span></span>
        </label>)}
      </fieldset>}
      <div className="culture-confirmation">
        {!artRoom && <p role="status">{hasAnswer ? 'Risposta pronta per la conferma.' : open && !pantheon ? 'Inserisci una risposta per continuare.' : 'Scegli una risposta per continuare.'}</p>}
        <button className="round-confirm" type="submit" disabled={disabled || !hasAnswer}>Conferma risposta <span aria-hidden="true">→</span></button>
        <small className="round-final-note">La risposta confermata è definitiva.</small>
      </div>
    </section>
  </div>
}
