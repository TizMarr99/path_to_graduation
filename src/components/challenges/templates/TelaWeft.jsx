import { isTelaCorrect } from '../../../lib/artGames.js'
import WeftMotion from './WeftMotion.jsx'
import './TelaWeft.css'

const assets = '/arte-mito/le-storie/tela/'
// Boundaries of the six motifs in the approved 1672 × 941 composition.
const edges = [107, 355, 571, 834, 1087, 1337, 1595]
const percent = (x) => (100 * x / 1672) + '%'

export default function TelaWeft({ rounds, locked, answers, open, disabled, motion, active, duration, dusk }) {
  const pulling = motion === 'pull'
  const focus = rounds.indexOf(active)
  const center = (edges[focus] + edges[focus + 1]) / 2
  return <div className="weft-stage" data-dusk={dusk} data-phase={motion}
    style={{ '--span': duration + 'ms', '--focus': percent(Math.min(1280, Math.max(390, center))) }}>
    <div className="weft-frame">
      <div className="weft-cloth">
        <img className="weft-base" alt="" src={assets + 'attesa.webp'} fetchPriority="high" />
        {rounds.map((item, index) => {
          const fixed = locked.includes(item.id)
          const right = fixed && isTelaCorrect(item, answers[item.id])
          const running = motion === 'weave' && active === item
          const layer = right ? 'completa' : [1, 4].includes(index) ? 'memoria' : 'disfatta'
          const state = running ? 'in lavorazione' : !fixed ? 'da tessere' : right ? 'completo' : 'incompleto'
          return <div key={item.id} className="weft-band" data-state={state} data-running={running}
            style={{ left: percent(edges[index]), right: percent(1672 - edges[index + 1]),
              '--shift': percent(-edges[index]), '--delay': (index % 3) * .14 + 's' }}>
            {fixed && <div className="weft-window">
              <img src={assets + layer + '.webp'} alt="" />
            </div>}
            {running && !right && <div className="weft-window weft-falter"><img src={assets + 'completa.webp'} alt="" /></div>}
            {running && <WeftMotion success={right} duration={duration} />}
            {pulling && fixed && !right && <div className="weft-gap">
              <img src={assets + 'notte.webp'} alt="" />
            </div>}
            <button type="button" className="weft-strip" disabled={disabled || !!motion || dusk}
              aria-label={`Ricamo ${index + 1}, ${state}`} onClick={() => open(item.id)}>
              <span>{index + 1}{fixed && !running && <sup>{right ? '✓' : '×'}</sup>}</span>
            </button>
          </div>
        })}
        {dusk && <img className="weft-sea" src={assets + 'notte.webp'} alt="" />}
        {pulling && <svg className="weft-yarn" viewBox="0 0 1672 941" aria-hidden="true">
          <path pathLength="1" d="M92 648 Q308 720 514 654 T945 640 Q1130 612 1240 688 T1710 622" />
        </svg>}
        {dusk && <img className="weft-chart" src={assets + 'tr-07.webp'} alt="" />}
      </div>
    </div>
  </div>
}
