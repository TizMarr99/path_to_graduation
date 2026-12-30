import ChallengeAssetGallery from './ChallengeAssetGallery.jsx'
import './literary-rounds.css'

function Laurel({ mirrored = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 240" className={mirrored ? 'laurel mirrored' : 'laurel'} fill="currentColor">
      <path d="M92 235 Q-20 142 60 22" fill="none" stroke="currentColor" strokeWidth="2" />
      {[[65,205,-38],[46,177,-23],[35,148,-9],[31,117,6],[35,86,17],[46,49,32]].map(([x,y,a]) => (
        <g key={y} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0 0 Q-21 -10 -23 -40 Q-6 -30 0 0 M1 -9 Q5 -33 27 -47 Q24 -25 1 -9" />
          <circle cx="7" cy="-7" r="3" />
        </g>
      ))}
    </svg>
  )
}

export function DivinePortrait({ round, value, disabled, onChange }) {
  return (
    <fieldset className="divine-portrait" disabled={disabled}>
      <legend className="sr-only">{round.prompt}</legend>
      <div className="divine-portrait-stage">
        <Laurel />
        <ChallengeAssetGallery compact assets={round.assets} imageClassName="divine-portrait-image" />
        <Laurel mirrored />
      </div>
      <div className="divine-names">
        {round.answerFields.map(({ id, label }, i) => (
          <label key={id}>
            {label}
            <input autoComplete="off" disabled={disabled} value={value[i] ?? ''}
              onChange={(event) => onChange(round.answerFields.map((_, j) => i === j ? event.target.value : value[j] ?? ''))} />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Incisioni per i quattro racconti: sandalo alato, labirinto, conchiglia, melagrana.
const emblems = {
  l1: 'M12 43 Q30 42 32 19 L44 22 Q39 38 47 45 Q48 50 42 50 H12 Q5 49 12 43 Z M20 42 L23 49 M28 38 L39 48 M30 33 L40 37 M32 26 L42 30 M44 22 Q55 19 58 7 Q44 14 29 9 Q28 15 34 19 M44 16 L53 15',
  l2: 'M33 53 V24 H24 V39 H41 V16 H16 V47 H49 V8 H8 V55 H56 V8 M32 8 V16 M24 31 H8 M41 31 H49 M33 47 H41 M49 23 H56',
  l3: 'M25 51 L6 30 Q3 19 13 19 Q14 10 23 12 Q32 3 41 12 Q50 10 51 19 Q61 19 58 30 L39 51 Z M13 19 L28 49 L23 12 M51 19 L36 49 L41 12 M32 9 V50 M26 51 L21 56 Q32 53 43 56 L38 51',
  l4: 'M25 19 L21 10 L29 13 L32 5 L36 13 L44 10 L40 19 C66 26 54 57 32 57 C10 57 -1 26 25 19 Z M26 20 Q32 23 40 19 M28 28 Q15 29 17 42 Q21 50 31 51 Z M36 28 Q49 29 47 42 Q43 50 33 51 Z M17 38 L29 35 M21 46 L30 41 M47 38 L35 35 M43 46 L34 41',
}

export function DivineTies({ round, choices, value, disabled, onChange }) {
  return (
    <fieldset className="divine-ties" disabled={disabled} aria-labelledby="kinship-question">
      <svg aria-hidden="true" className="kinship-emblem" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d={emblems[round.id]} />
      </svg>
      <h4 id="kinship-question">{round.prompt}</h4>
      <div className="kinship-branches">
        {choices.map((choice) => (
          <label key={choice.id}>
            <input type="radio" name={round.id} checked={value === choice.id} onChange={() => onChange(choice.id)} />
            {choice.text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function PoetryPage({ round, value, disabled, onChange }) {
  const hasGap = round.prompt.includes('____')
  const [before, after] = hasGap ? round.prompt.split('____') : [round.questionNote]
  const input = {
    autoComplete: 'off', spellCheck: false, value, disabled,
    onChange: (event) => onChange(event.target.value),
  }

  return (
    <div className="poetry-cover">
      <div className="poetry-page">
        <Laurel mirrored />
        {!hasGap && (
          <input {...input} className="poetry-title" placeholder="Titolo della poesia" aria-label={round.prompt} />
        )}
        <blockquote>{before}{hasGap && (
          <textarea {...input} rows={1} className="poetry-gap" aria-label="Versi mancanti" placeholder="Scrivi qui…" />
        )}{after}</blockquote>
        <span aria-hidden="true" className="poetry-colophon">❦</span>
      </div>
    </div>
  )
}
