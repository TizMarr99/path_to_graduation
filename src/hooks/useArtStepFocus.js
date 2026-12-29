import { useEffect, useRef } from 'react'

export default function useArtStepFocus(step) {
  const heading = useRef(null)
  const previousStep = useRef(step)

  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [step])

  return heading
}
