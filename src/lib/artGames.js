import { matchesAcceptedAnswer, normalizeAnswer } from './answerNormalization.js'

export function assignArtSlot(slots, index, piece) {
  const next = [...slots]
  const previous = next.indexOf(piece)
  if (previous !== -1) next[previous] = next[index]
  next[index] = piece
  return next
}

export function restorationSlots(round, answer) {
  const count = round.correctOrder.length
  if (Array.isArray(answer) && answer.length === count) return answer
  const previous = round.art?.previousOrder
  if (Array.isArray(answer) && answer.length === previous?.length) {
    const top = answer.map((id) => previous.includes(id) ? id : '')
    return [...top, ...top.map((id) => id ? `${id}-basso` : '')]
  }
  return Array(count).fill('')
}

export function countRoutePoints(order, expected) {
  // The longest ordered subsequence is the set of fragments that can stay in place.
  const lengths = order.map(() => 0)
  order.forEach((id, index) => {
    const position = expected.indexOf(id)
    if (position === -1 || order.indexOf(id) !== index) return
    lengths[index] = 1
    for (let previous = 0; previous < index; previous += 1) {
      if (expected.indexOf(order[previous]) < position) {
        lengths[index] = Math.max(lengths[index], lengths[previous] + 1)
      }
    }
  })
  return Math.max(0, ...lengths)
}

export function isArtText(answer) {
  return typeof answer === 'string' && Boolean(answer.trim())
}

// Left to right on the loom. Independent of the chronology of the voyage.
export const telaStripOrder = ['eea', 'morti', 'sirene', 'ogigia', 'stretto', 'ciclopi']

export function isTelaCorrect(round, answer) {
  return isArtText(answer) && matchesAcceptedAnswer(answer, round.acceptedAnswers)
}

export function shadowTourFinished(state, id, now = Date.now()) {
  const deadline = state.observationDeadlines?.[id]
  return Number.isFinite(deadline) && deadline <= now
}

export function artPointFromEvent(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height]
}

export function positionStyle([x, y]) {
  return { left: `${x * 100}%`, top: `${y * 100}%` }
}

function isChoice(choices, id) {
  return choices.some((choice) => choice.id === id)
}

export function hasAllArtSlots(slots, pieceIds, count) {
  return slots?.length === count && new Set(slots).size === count && slots.every((id) => pieceIds.includes(id))
}

export function identifiedLabels(rounds, locks) {
  return rounds.filter((round) => locks[round.id]?.answer === round.correctChoiceId)
}

export function canSubmitArtGame(challenge, draft) {
  const { artGame, rounds } = challenge
  const answers = draft.multiRoundAnswers ?? {}
  if (artGame === 'weaving') {
    const pieceIds = rounds.map(({ id }) => id)
    const locks = draft.telaLockedIds
    return (locks === undefined || (Array.isArray(locks) && locks.length === rounds.length &&
      pieceIds.every((id) => locks.includes(id)))) &&
      rounds.every((round) => isArtText(answers[round.id])) &&
      hasAllArtSlots(draft.orderedItemIds, pieceIds, rounds.length)
  }
  if (artGame === 'inferno') {
    return rounds.every((round) => {
      const answer = answers[round.id]
      return isArtText(answer?.[0]) && isArtText(answer?.[1]) && isChoice(round.choices, answer[2])
    })
  }
  if (artGame === 'labels') {
    return rounds.every((round) => isChoice(round.choices, draft.lockedRounds?.[round.id]?.answer)) &&
      identifiedLabels(rounds, draft.lockedRounds).every((round) => isChoice(round.art.corrections, answers[round.id]))
  }
  return rounds.every((round) => Boolean(draft.lockedRounds?.[round.id]))
}

export function tokens(value) {
  return normalizeAnswer(value).match(/[\p{L}\p{N}]+/gu) ?? []
}

export function countVerseWords(answer, expected) {
  const given = tokens(answer)
  const reference = tokens(expected)
  let previous = Array.from({ length: reference.length + 1 }, (_, index) => index)
  for (const [index, word] of given.entries()) {
    const next = [index + 1]
    reference.forEach((expectedWord, position) => {
      next.push(Math.min(next[position] + 1, previous[position + 1] + 1,
        previous[position] + Number(word !== expectedWord)))
    })
    previous = next
  }
  return Math.max(0, reference.length - previous.at(-1))
}

function normalizedName(value) {
  return tokens(value.replace(/\b(?:assieme|insieme)\s+(?:a|con)\b/gi, ' e ')).join(' ')
}

function matchesPerson(answer, round) {
  if (typeof answer !== 'string') return false
  const names = round.art.people
  if (names.length === 1) return matchesAcceptedAnswer(answer, names[0])
  const typed = normalizedName(answer)
  return names[0].some((left) => names[1].some((right) => [' ', ' e '].some((joiner) =>
    [`${left}${joiner}${right}`, `${right}${joiner}${left}`].some((pair) => normalizedName(pair) === typed))))
}

export function pointInArtArea(point, area) {
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite)) return false
  const [x, y] = point
  const [left, top, right, bottom] = area
  return x >= left && x <= right && y >= top && y <= bottom
}

const viewBounds = {
  rotation: [0, 360],
  angle: [-85, 85],
  distance: [40, 100],
  tiltX: [-35, 35],
  tiltY: [-35, 35],
}

export const initialArtView = { rotation: 0, angle: 0, distance: 100, tiltX: 0, tiltY: 0 }

// Start with an oblique, rotated view while leaving the painting in frame.
export function createIllusionStartingView(roundId, random = Math.random) {
  const between = (min, max) => min + Math.floor(random() * (max - min + 1))
  const direction = random() < .5 ? -1 : 1
  return {
    rotation: wrapArtRotation(direction * between(55, 105)),
    angle: direction * between(roundId === 'il1' ? 42 : 50, 67),
    distance: between(78, 91),
    tiltX: -direction * between(16, 29),
    tiltY: direction * between(8, 17),
  }
}

export function wrapArtRotation(angle) {
  return ((angle % 360) + 360) % 360
}

export const artViewControls = [
  ['rotation', 'Rotazione', '°'], ['angle', 'Angolazione', '°'], ['distance', 'Dimensione', '%'],
  ['tiltX', 'Inclinazione verticale', '°'], ['tiltY', 'Inclinazione orizzontale', '°'],
].map(([key, label, unit]) => ({ key, label, unit, bounds: viewBounds[key] }))

function isLegacyIllusionDiscovered(round, discovery) {
  const view = discovery?.view
  if (discovery?.choice !== round.correctChoiceId || !view || !artViewControls.every(({ key, bounds }) =>
    Number.isFinite(view[key]) && view[key] >= bounds[0] && view[key] <= bounds[1])) return false
  return Object.entries(round.art.validView).every(([key, [min, max]]) => view[key] >= min && view[key] <= max)
}

export function scoreIllusion(round, answer) {
  if (typeof answer === 'string') return Number(answer === round.art.observation?.correctChoiceId)
  // Older submissions already recorded a pose and up to two answers.
  if (!isLegacyIllusionDiscovered(round, answer)) return 0
  const task = round.art.second
  const points = answer.second
  const correct = task.areas
    ? Array.isArray(points) && points.length === 2 && task.areas.every((area) => points.some((point) => pointInArtArea(point, area)))
    : answer.second === task.correctChoiceId
  return Number(correct)
}

export function evaluateArtGame(challenge, draft) {
  const { artGame, rounds } = challenge
  const answers = draft.multiRoundAnswers ?? {}
  const locks = draft.lockedRounds ?? {}
  const solution = (choiceId, choices) => choices.find(({ id }) => id === choiceId)?.text
  if (artGame === 'weaving') {
    const recognition = rounds.filter((round) => isTelaCorrect(round, answers[round.id])).length
    const route = countRoutePoints(draft.orderedItemIds ?? [], challenge.correctOrder)
    const total = recognition + route
    return {
      isCorrect: recognition >= 4 && route >= 4, scoreEarned: total, maxScore: 12,
      message: `Risposte ${recognition}/6 (minimo 4). Rotta ${route}/6 (minimo 4). Totale ${total}/12 (minimo 8).`,
      solutionLines: challenge.correctOrder.map((id, index) => {
        const round = rounds.find((entry) => entry.id === id)
        const given = isArtText(answers[id]) ? answers[id] : '—'
        const answer = isTelaCorrect(round, given) ? `${given} ✓` : `${given} → ${round.acceptedAnswers[0]}`
        return `${index + 1}. ${round.solutionLabel} · ${answer}`
      }),
    }
  }
  if (artGame === 'inferno') {
    const results = rounds.map((round) => {
      const [circle, person, reason] = Array.isArray(answers[round.id]) ? answers[round.id] : []
      return {
        circle: isArtText(circle) && matchesAcceptedAnswer(circle, round.acceptedAnswers),
        person: matchesPerson(person, round),
        reason: round.correctChoiceId === reason,
      }
    })
    const circles = results.filter(({ circle }) => circle).length
    const people = results.filter(({ person }) => person).length
    const reasons = results.filter(({ reason }) => reason).length
    const total = circles + people + reasons
    return {
      isCorrect: total >= 8 && circles >= 3 && people >= 3, scoreEarned: total, maxScore: 12,
      message: `Cerchi ${circles}/4 (minimo 3). Personaggi ${people}/4 (minimo 3). Contrappassi ${reasons}/4. Totale ${total}/12 (minimo 8).`,
      solutionLines: rounds.map((round, index) => {
        const { circle, person, reason } = results[index]
        return `${round.title} · ${round.acceptedAnswers[0]} ${circle ? '✓' : '✗'} · ${round.art.people.map((aliases) => aliases[0]).join(' e ')} ${person ? '✓' : '✗'} · ${solution(round.correctChoiceId, round.choices)} ${reason ? '✓' : '✗'}`
      }),
    }
  }
  if (artGame === 'labels') {
    const eligible = identifiedLabels(rounds, locks)
    const identified = eligible.length
    const corrected = eligible.filter((round) => answers[round.id] === round.art.correctCorrectionId).length
    const total = identified + corrected
    return {
      isCorrect: total >= 7, scoreEarned: total, maxScore: 10,
      message: identified
        ? `Errori individuati ${identified}/5. Correzioni esatte ${corrected}/${identified}. Totale ${total}/10 (minimo 7).`
        : 'Nessun errore individuato. Totale 0/10 (minimo 7).',
      solutionLines: rounds.map((round, index) =>
        `Opera ${index + 1} · ${round.art.field}: ${solution(round.art.correctCorrectionId, round.art.corrections)}. ${round.explanation}`),
    }
  }
  const total = rounds.reduce((sum, round) => sum + scoreIllusion(round, locks[round.id]?.answer), 0)
  return {
    isCorrect: total >= challenge.minimumCorrectRounds, scoreEarned: total, maxScore: rounds.length,
    message: `${total}/${rounds.length} opere superate.`,
    solutionLines: rounds.map((round) => `${round.solutionLabel} · ${round.explanation}`),
  }
}
