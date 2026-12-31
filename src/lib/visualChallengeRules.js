import { evaluateMaze, isMazeComplete } from './ariadneMaze.js'
import { matchesAcceptedAnswer, normalizeAnswer } from './answerNormalization.js'
import { canSubmitArtGame, countVerseWords, pointInArtArea, shadowTourFinished } from './artGames.js'

function matchesPassageAnswer(answer, aliases) {
  const normalizeWords = (value) => normalizeAnswer(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const words = normalizeWords(answer)
  return Boolean(words) && aliases.some((alias) => normalizeWords(alias) === words)
}

export function evaluateVisualRound(challenge, round, answer, visibleCount = 1) {
  const history = round.art?.previousQuestion
  const previous = (Array.isArray(history) ? history : [history]).find((entry) =>
    entry?.choices.some(({ id }) => id === answer),
  )
  if (previous) {
    return {
      isCorrect: answer === previous.correctChoiceId,
      solution: previous.choices.find(({ id }) => id === previous.correctChoiceId)?.text,
      previousQuestion: true,
      explanation: previous.explanation,
    }
  }
  if (round.maze) return evaluateMaze(round.maze, answer)
  if (round.mode === 'restoration') {
    const expected = round.art?.previousOrder && answer?.length === round.art.previousOrder.length ? round.art.previousOrder : round.correctOrder
    return {
      isCorrect: Array.isArray(answer) && answer.length === expected.length &&
        expected.every((id, index) => id === answer[index]),
      solution: round.solutionLabel,
    }
  }
  if (round.mode === 'image_point') {
    return { isCorrect: pointInArtArea(answer, round.art.area), solution: round.solutionLabel }
  }
  if (round.art?.minimumWords) {
    const words = countVerseWords(typeof answer === 'string' ? answer : '', round.acceptedAnswers[0])
    return { isCorrect: words >= round.art.minimumWords, solution: round.solutionLabel }
  }
  if (round.mode === 'ordering') {
    const expected = round.correctOrder
    return {
      isCorrect: Array.isArray(answer) && answer.length === expected.length && expected.every((id, index) => answer[index] === id),
      solution: expected.map((id) => round.choices.find((choice) => choice.id === id)?.text).join(' → '),
    }
  }
  if (challenge.type === 'memory_palette') {
    return {
      isCorrect: Array.isArray(answer) && answer.length === round.correctColorIds.length &&
        new Set(answer).size === answer.length && answer.every((id) => round.correctColorIds.includes(id)),
      solution: round.colors.filter((c) => round.correctColorIds.includes(c.id)).map((c) => c.name).join(', '),
    }
  }
  if (round.mode === 'classification') {
    const categories = new Map(round.choices.map(({ id, text }) => [id, text]))
    const selections = Array.isArray(answer) ? answer : []
    const fieldResults = round.answerFields.map((field, index) => ({
      label: field.label,
      expected: field.acceptedAnswers.map((id) => categories.get(id)).join(' / '),
      isCorrect: field.acceptedAnswers.includes(selections[index]) && categories.has(selections[index]),
    }))
    const complete = selections.length === fieldResults.length && selections.every((id) => categories.has(id))
    return {
      isCorrect: complete && fieldResults.filter((field) => field.isCorrect).length >= (round.minimumCorrectFields ?? fieldResults.length),
      solution: fieldResults.map(({ label, expected }) => `${label}: ${expected}`).join(' · '),
      fieldResults,
    }
  }
  if (round.mode === 'text_fields') {
    const fieldResults = round.answerFields.map((field, index) => {
      const typed = Array.isArray(answer) ? answer[index] ?? '' : ''
      return { label: field.label, expected: field.acceptedAnswers[0], isCorrect: matchesAcceptedAnswer(typed, field.acceptedAnswers) }
    })
    return {
      isCorrect: fieldResults.length > 0 && fieldResults.every((field) => field.isCorrect),
      solution: fieldResults.map((field) => field.expected).join(' · '),
      fieldResults,
    }
  }
  if (round.mode === 'multiple_select') {
    const expected = new Set(round.correctChoiceIds)
    const ids = Array.isArray(answer) ? answer : []
    const selection = new Set(ids)
    return {
      isCorrect: expected.size > 0 && ids.length === expected.size && selection.size === expected.size && [...selection].every((id) => expected.has(id)),
      solution: round.choices.filter((choice) => expected.has(choice.id)).map((choice) => choice.text).join(' · '),
    }
  }
  const aliases = [...(round.acceptedAnswers ?? [])]
  for (const brand of round.recognizedBrands ?? []) {
    for (const alias of round.acceptedAnswers ?? []) aliases.push(`${brand} ${alias}`, `${alias} ${brand}`)
  }
  const open = challenge.type === 'progressive_clue_rounds' || round.mode === 'free_text'
  const matches = challenge.quizSubType === 'am-completa-testo' ? matchesPassageAnswer : matchesAcceptedAnswer
  // An earlier prototype stored the two symbols separately. Confirmed answers
  // remain valid after switching to selection of a single illustrated pair.
  const choiceAnswer = challenge.quizSubType === 'am-simboli-dei' && Array.isArray(answer)
    ? [...answer].sort().join('+') : answer
  const isCorrect = open ? matches(answer ?? '', aliases) : choiceAnswer === round.correctChoiceId
  return {
    isCorrect,
    solution: round.solutionLabel || (open ? aliases[0] : round.choices?.find((c) => c.id === round.correctChoiceId)?.text),
    descriptivePoints: isCorrect ? Math.max(1, 4 - visibleCount) : 0,
  }
}

export function matchesTimelineDecade(answer, year) {
  const short = String(year).slice(2)
  const word = { 1920: 'venti', 1950: 'cinquanta', 1960: 'sessanta', 1970: 'settanta', 1980: 'ottanta', 1990: 'novanta' }[year]
  return matchesAcceptedAnswer(answer, [String(year), short, `${short}s`, `${year}s`, `anni ${short}`, `anni ${year}`, word, `anni ${word}`])
}

// Equal periods belong to the same slots; a repeated item never earns extra points.
export function countVisualTimelinePlacements(order = [], correctOrder = [], items = [], allowEqualYears = false) {
  const years = new Map(items.map((item) => [item.id, item.year]))
  const seen = new Set()
  return correctOrder.reduce((count, expectedId, index) => {
    const actualId = order[index]
    if (!years.has(actualId) || seen.has(actualId)) return count
    seen.add(actualId)
    const matches = actualId === expectedId || (
      allowEqualYears && Number.isFinite(years.get(actualId)) &&
      years.get(actualId) === years.get(expectedId)
    )
    return count + Number(matches)
  }, 0)
}

export function reconcileVisualTimelineOrder(order = [], initialOrder = []) {
  const valid = new Set(initialOrder)
  return [...new Set([...order.filter((id) => valid.has(id)), ...initialOrder])]
}

// Persist absolute deadlines, never a fresh countdown on remount/refresh.
export function observationPhase(deadline, now) {
  if (!Number.isFinite(deadline)) return 'unseen'
  return now < deadline ? 'viewing' : 'answering'
}

export function cartellinoAnswers(challenge, draft = {}) {
  return challenge.rounds.map((round) => {
    const answer = draft.multiRoundAnswers?.[round.id] ?? draft.lockedRounds?.[round.id]?.answer
    return round.choices.some((choice) => choice.id === answer) ? answer : ''
  })
}

export function canSubmitCartellino(challenge, draft) {
  const answers = cartellinoAnswers(challenge, draft)
  return answers.every(Boolean) &&
    new Set(answers).size === challenge.rounds.length
}

export function canSubmitVisualChallenge(challenge, state = {}, now = Date.now(), draft = {}) {
  if (challenge.contentStatus && challenge.contentStatus !== 'ready') return false
  if (challenge.artGame) {
    return canSubmitArtGame(challenge, draft) && (challenge.artGame !== 'shadows' ||
      challenge.rounds.every((round) => shadowTourFinished(state, round.id, now)))
  }
  if (challenge.quizSubType === 'am-filo-arianna') {
    return challenge.rounds.every((round) => round.maze && isMazeComplete(round.maze, draft.lockedRounds?.[round.id]?.answer))
  }
  if (challenge.quizSubType === 'am-cartellino' && challenge.simultaneousRounds) {
    return canSubmitCartellino(challenge, draft)
  }
  if (challenge.contentVersion === 2) {
    if (challenge.type === 'visual_timeline') {
      const slots = draft.visualTimelineSlots ?? {}
      const capacities = [1, 1, 1, 2, 1, 1]
      return state.visualTimelineRevealedCount === challenge.items.length &&
        challenge.items.every((item) => Number.isInteger(slots[item.id]) && slots[item.id] >= 0 && slots[item.id] < 6) &&
        capacities.every((capacity, slot) => challenge.items.filter((item) => slots[item.id] === slot).length === capacity)
    }
    if (challenge.rounds && !challenge.simultaneousRounds &&
      !challenge.rounds.every((round) => draft.lockedRounds?.[round.id])) return false
  }
  const timedRounds = challenge.type === 'memory_palette'
    ? challenge.rounds
    : challenge.type === 'multi_round_quiz' ? challenge.rounds.filter((round) => round.displaySeconds) : []
  return timedRounds.every((round) => observationPhase(state.observationDeadlines?.[round.id], now) === 'answering')
}
