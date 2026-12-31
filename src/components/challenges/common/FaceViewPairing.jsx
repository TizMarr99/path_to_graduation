import { useState } from 'react'
import './face-view-pairing.css'

export default function FaceViewPairing({ fields, directions, value, onChange, disabled }) {
  const [active, setActive] = useState(() => Math.max(0, fields.findIndex((_, index) => !value[index])))
  const [announcement, setAnnouncement] = useState('')

  function assign(direction) {
    const next = fields.map((_, index) => index === active ? direction.id : value[index] ?? '')
    onChange(next)
    setAnnouncement(`${fields[active].label}, ${direction.text}.`)
    const unpaired = next.findIndex((entry) => !entry)
    if (unpaired >= 0) setActive(unpaired)
  }

  return <div className="face-view-pairing">
    <div className="face-view-choices">
      <fieldset disabled={disabled}>
        <legend>Tratto del viso</legend>
        {fields.map((field, index) => {
          const assigned = directions.find(({ id }) => id === value[index])
          return <button key={field.id} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
            <span>{field.label}</span>
            <small>{assigned?.text ?? 'Da abbinare'}</small>
          </button>
        })}
      </fieldset>
      <fieldset disabled={disabled} aria-label={`Punto di vista per ${fields[active].label.toLowerCase()}`}>
        <legend>Punto di vista</legend>
        {directions.map((direction) => <button key={direction.id} type="button"
          aria-pressed={direction.id === value[active]} onClick={() => assign(direction)}>
          {direction.text}
        </button>)}
      </fieldset>
    </div>
    <p className="sr-only" role="status">{announcement}</p>
  </div>
}
