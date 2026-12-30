import { useId } from 'react'
import './pantheon-solids.css'

const models = {
  Cilindro: {
    body: 'M20 24 A30 10 0 0 1 80 24 V76 A30 10 0 0 1 20 76 Z',
    light: 'M20 24 A30 10 0 1 1 80 24 A30 10 0 1 1 20 24 Z',
    hidden: 'M20 76 A30 10 0 0 1 80 76',
    shade: 'M63 33 Q75 32 80 24 V76 Q78 83 63 85 Z',
  },
  Cono: {
    body: 'M50 10 L84 75 A34 11 0 1 1 16 75 Z',
    hidden: 'M16 75 A34 11 0 0 1 84 75',
    shade: 'M50 10 L84 75 Q84 82 66 85 Z',
  },
  Sfera: {
    body: 'M14 50 A36 36 0 1 1 86 50 A36 36 0 1 1 14 50 Z',
    hidden: 'M14 50 A36 12 0 0 1 86 50 M50 14 A14 36 0 0 1 50 86',
    visible: 'M14 50 A36 12 0 0 0 86 50 M50 14 A14 36 0 0 0 50 86',
    shade: 'M74 23 A36 36 0 0 1 23 74 Q73 86 74 23',
  },
  Cubo: {
    body: 'M18 29 L50 13 L82 29 V69 L50 85 L18 69 Z',
    light: 'M18 29 L50 13 L82 29 L50 45 Z',
    hidden: 'M18 69 L50 53 L82 69 M50 53 V13',
    visible: 'M50 45 V85',
    shade: 'M50 45 L82 29 V69 L50 85 Z',
  },
}

function SolidDrawing({ name }) {
  const id = useId()
  const model = models[name]
  const Gradient = name === 'Sfera' ? 'radialGradient' : 'linearGradient'
  const lighting = name === 'Sfera' ? { cx: '30%', cy: '28%', r: '70%' } : {}
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
      <defs>
        <Gradient id={id} {...lighting}>
          <stop stopColor="currentColor" stopOpacity=".45" />
          <stop offset=".23" stopColor="currentColor" stopOpacity=".85" />
          <stop offset=".88" stopColor="currentColor" stopOpacity=".16" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".36" />
        </Gradient>
        <pattern id={id + '-ink'} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0 V4" strokeWidth="1.6" />
        </pattern>
      </defs>
      <path d="M50 3 V95 M7 86 H93 M7 13 H93 M16 9 V91 M84 9 V91" opacity=".32" strokeWidth=".75" />
      <path d={model.body} fill={`url(#${id})`} strokeWidth="1.6" />
      <path d={model.shade} fill={`url(#${id}-ink)`} stroke="none" />
      {model.light && <path d={model.light} fill="currentColor" fillOpacity=".42" />}
      <path d={model.hidden} strokeDasharray="3 3" opacity=".76" />
      {model.visible && <path d={model.visible} />}
    </svg>
  )
}

export default function PantheonSolids({ value = '', onChange, disabled }) {
  const selection = value.trim().toLowerCase()
  return (
    <fieldset className="pantheon-solids" disabled={disabled}>
      <legend>Scegli il solido</legend>
      <div>
        {Object.keys(models).map((name) => (
          <label key={name}>
            <input type="radio" name="pantheon" value={name} checked={selection === name.toLowerCase()}
              onChange={() => onChange(name)} />
            <SolidDrawing name={name} />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
