import { useMemo, useRef, useState } from 'react'
import {
  createInitialDraftAnswerForChallenge,
  createInitialRuntimeStateForChallenge,
} from '../lib/challengeDraftState'
import { canSubmitVisualChallenge, reconcileVisualTimelineOrder } from '../lib/visualChallengeRules.js'
import { evaluateChallenge } from '../lib/challengeRegistry'
import { describePlayerAnswers } from '../lib/challengeReview.js'
import { computeSubgameStats } from '../lib/challengeRewards'

/**
 * @param {import('../types/challenge').Category | null} category
 * @returns {import('../types/challenge').ChallengeFeedback}
 */
function createFeedback(category) {
  return {
    isCorrect: false,
    title: '',
    message: '',
    attemptedChallengeId: '',
    categoryTitle: category?.title ?? '',
    speaker: 'neutral',
    tone: 'idle',
    solutionLines: [],
  }
}

function createChallengeResultMap() {
  return {}
}

function createChallengeDraftAnswerMap() {
  return {}
}

function createChallengeStateMap() {
  return {}
}

function findChallengeById(challenges, challengeId) {
  return challenges.find((challenge) => challenge.id === challengeId) ?? null
}

function resolveInitialChallengeId(challenges, preferredChallengeId, persistedChallengeId = '') {
  if (preferredChallengeId && findChallengeById(challenges, preferredChallengeId)) {
    return preferredChallengeId
  }

  if (findChallengeById(challenges, persistedChallengeId)) return persistedChallengeId
  return challenges[0]?.id ?? ''
}

function findNextUnresolvedChallengeId(challenges, resolvedChallengeIds, currentChallengeId) {
  if (!challenges.length) {
    return ''
  }

  const currentIndex = challenges.findIndex((challenge) => challenge.id === currentChallengeId)
  const orderedChallenges =
    currentIndex >= 0
      ? [...challenges.slice(currentIndex + 1), ...challenges.slice(0, currentIndex + 1)]
      : challenges

  return (
    orderedChallenges.find((challenge) => !resolvedChallengeIds.includes(challenge.id))?.id ?? ''
  )
}

function resolveInitialDraftAnswer(challenge, persistedDraftAnswer = null) {
  const initialDraft = createInitialDraftAnswerForChallenge(challenge)

  if (!persistedDraftAnswer) {
    return initialDraft
  }

  // Preserve historic results and snapshots; obsolete, unconfirmed input cannot answer a revised quiz.
  if (challenge.contentVersion === 2 && persistedDraftAnswer.contentVersion !== 2) {
    return initialDraft
  }

  // A revised prototype can have new rounds ahead of a saved cursor.
  const nextUnconfirmedIndex = challenge.contentVersion === 2
    ? challenge.rounds?.findIndex((round) => !persistedDraftAnswer.lockedRounds?.[round.id])
    : -1

  return {
    ...initialDraft,
    ...persistedDraftAnswer,
    roundChoiceOrders: { ...initialDraft.roundChoiceOrders, ...persistedDraftAnswer.roundChoiceOrders },
    ...(nextUnconfirmedIndex >= 0 ? {
      roundCursor: Math.min(persistedDraftAnswer.roundCursor ?? 0, nextUnconfirmedIndex),
    } : {}),
    ...(challenge.artGame === 'weaving' ? {
      telaLockedIds: persistedDraftAnswer.telaLockedIds,
      telaOverview: persistedDraftAnswer.telaOverview,
    } : {}),
    ...(challenge.artGame === 'illusions' ? {
      artTools: Object.fromEntries(challenge.rounds.map(({ id }) => [id, {
        ...initialDraft.artTools[id],
        ...persistedDraftAnswer.artTools?.[id],
      }])),
    } : {}),
    visualTimelineOrderIds: challenge.type === 'visual_timeline'
      ? reconcileVisualTimelineOrder(persistedDraftAnswer.visualTimelineOrderIds, challenge.initialOrder)
      : initialDraft.visualTimelineOrderIds,
    imageOptionSelections:
      persistedDraftAnswer.imageOptionSelections ?? initialDraft.imageOptionSelections,
    imageOptionItemOrderIds:
      persistedDraftAnswer.imageOptionItemOrderIds?.length
        ? persistedDraftAnswer.imageOptionItemOrderIds
        : initialDraft.imageOptionItemOrderIds,
    imageOptionSourceOrderIds:
      persistedDraftAnswer.imageOptionSourceOrderIds?.length
        ? persistedDraftAnswer.imageOptionSourceOrderIds
        : initialDraft.imageOptionSourceOrderIds,
  }
}

function resolveInitialChallengeState(challenge, persistedChallengeState = null) {
  const initialState = createInitialRuntimeStateForChallenge(challenge)

  if (!persistedChallengeState) {
    return initialState
  }

  return {
    ...initialState,
    ...persistedChallengeState,
  }
}

function resolvePersistedDraftAnswersByChallengeId(
  persistedSession,
  initialChallenge,
  initialChallengeId,
) {
  const persistedDraftAnswers = persistedSession?.draftAnswersByChallengeId ??
    createChallengeDraftAnswerMap()

  if (!initialChallenge || !initialChallengeId) {
    return persistedDraftAnswers
  }

  const initialPersistedDraft =
    persistedDraftAnswers[initialChallengeId] ??
    (persistedSession?.currentChallengeId === initialChallengeId ? persistedSession.draftAnswer : null)

  if (!initialPersistedDraft && initialChallenge.contentVersion !== 2) {
    return persistedDraftAnswers
  }

  return {
    ...persistedDraftAnswers,
    [initialChallengeId]: resolveInitialDraftAnswer(initialChallenge, initialPersistedDraft),
  }
}

function resolvePersistedChallengeStatesByChallengeId(
  persistedSession,
  initialChallenge,
  initialChallengeId,
) {
  const persistedChallengeStates = persistedSession?.challengeStatesByChallengeId ??
    createChallengeStateMap()

  if (!initialChallenge || !initialChallengeId) {
    return persistedChallengeStates
  }

  const initialPersistedChallengeState =
    persistedChallengeStates[initialChallengeId] ??
    (persistedSession?.currentChallengeId === initialChallengeId ? persistedSession.challengeState : null)

  if (!initialPersistedChallengeState) {
    return persistedChallengeStates
  }

  return {
    ...persistedChallengeStates,
    [initialChallengeId]: resolveInitialChallengeState(
      initialChallenge,
      initialPersistedChallengeState,
    ),
  }
}

/**
 * @param {import('../types/challenge').Category | null} category
 * @param {string} [preferredChallengeId]
 * @param {object | null} [persistedSession]
 */
export function useChallengeSession(category, preferredChallengeId = '', persistedSession = null) {
  const submittedIdsRef = useRef(new Set(Object.keys(persistedSession?.challengeResults ?? {})))
  const challenges = category?.challenges ?? []
  const initialChallengeId = resolveInitialChallengeId(
    challenges,
    preferredChallengeId,
    persistedSession?.currentChallengeId ?? '',
  )
  const initialChallenge = findChallengeById(challenges, initialChallengeId)
  const initialDraftAnswersByChallengeId = resolvePersistedDraftAnswersByChallengeId(
    persistedSession,
    initialChallenge,
    initialChallengeId,
  )
  const initialChallengeStatesByChallengeId = resolvePersistedChallengeStatesByChallengeId(
    persistedSession,
    initialChallenge,
    initialChallengeId,
  )
  const [currentChallengeId, setCurrentChallengeId] = useState(initialChallengeId)
  const [challengeResults, setChallengeResults] = useState(
    () => persistedSession?.challengeResults ?? createChallengeResultMap(),
  )
  const [draftAnswer, setDraftAnswer] = useState(() =>
    resolveInitialDraftAnswer(
      initialChallenge,
      initialDraftAnswersByChallengeId[initialChallengeId] ?? null,
    ),
  )
  const [challengeState, setChallengeState] = useState(() =>
    resolveInitialChallengeState(
      initialChallenge,
      initialChallengeStatesByChallengeId[initialChallengeId] ?? null,
    ),
  )
  const [draftAnswersByChallengeId, setDraftAnswersByChallengeId] = useState(
    initialDraftAnswersByChallengeId,
  )
  const [challengeStatesByChallengeId, setChallengeStatesByChallengeId] = useState(
    initialChallengeStatesByChallengeId,
  )
  const [isHintVisible, setIsHintVisible] = useState(persistedSession?.isHintVisible ?? false)
  const [feedback, setFeedback] = useState(() => createFeedback(category))
  const [feedbackMode, setFeedbackMode] = useState('closed')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sessionCorrectCount, setSessionCorrectCount] = useState(
    persistedSession?.sessionCorrectCount ?? 0,
  )
  const [sessionWrongCount, setSessionWrongCount] = useState(
    persistedSession?.sessionWrongCount ?? 0,
  )

  const currentChallenge = findChallengeById(challenges, currentChallengeId)
  const totalChallenges = challenges.length
  const currentIndex = challenges.findIndex((challenge) => challenge.id === currentChallengeId)
  const challengeNumber = currentIndex >= 0 ? currentIndex + 1 : 0
  const resolvedChallengeIds = Object.keys(challengeResults).filter((id) => findChallengeById(challenges, id))
  const resolvedChallengeCount = resolvedChallengeIds.length
  const allChallengesResolved = totalChallenges > 0 && resolvedChallengeCount >= totalChallenges

  const subgameStats = useMemo(() => {
    const feedbackMap = new Map(Object.entries(challengeResults))
    return computeSubgameStats(category, feedbackMap, currentChallengeId)
  }, [challengeResults, currentChallengeId, category])
  const hasFeedback = feedbackMode !== 'closed' && Boolean(feedback.attemptedChallengeId)
  const isCurrentChallengeResolved = Boolean(currentChallenge && challengeResults[currentChallenge.id])
  const isComplete = allChallengesResolved && !hasFeedback

  const progressLabel = useMemo(() => {
    if (!totalChallenges) {
      return 'Quiz risolti 0 di 0'
    }

    return `Quiz risolti ${resolvedChallengeCount} di ${totalChallenges}`
  }, [resolvedChallengeCount, totalChallenges])

  function resetChallengeState() {
    submittedIdsRef.current.clear()
    const nextInitialChallenge = findChallengeById(challenges, initialChallengeId)
    const nextInitialDraftAnswer = createInitialDraftAnswerForChallenge(nextInitialChallenge)
    const nextInitialChallengeState = createInitialRuntimeStateForChallenge(nextInitialChallenge)

    setCurrentChallengeId(initialChallengeId)
    setChallengeResults(createChallengeResultMap())
    setDraftAnswer(nextInitialDraftAnswer)
    setChallengeState(nextInitialChallengeState)
    setDraftAnswersByChallengeId(
      initialChallengeId
        ? {
            [initialChallengeId]: nextInitialDraftAnswer,
          }
        : createChallengeDraftAnswerMap(),
    )
    setChallengeStatesByChallengeId(
      initialChallengeId
        ? {
            [initialChallengeId]: nextInitialChallengeState,
          }
        : createChallengeStateMap(),
    )
    setIsHintVisible(false)
    setFeedback(createFeedback(category))
    setFeedbackMode('closed')
    setIsSubmitting(false)
    setSessionCorrectCount(0)
    setSessionWrongCount(0)
  }

  function updateDraftAnswer(partialDraft) {
    if (isCurrentChallengeResolved) return
    setDraftAnswer((currentDraft) => {
      const nextDraft = {
        ...currentDraft,
        ...partialDraft,
      }
      if (currentChallenge?.contentVersion === 2) {
        nextDraft.lockedRounds = { ...partialDraft.lockedRounds, ...currentDraft.lockedRounds }
        nextDraft.roundCursor = Math.max(currentDraft.roundCursor ?? 0, nextDraft.roundCursor ?? 0)
      }

      if (currentChallengeId) {
        setDraftAnswersByChallengeId((currentAnswersByChallengeId) => ({
          ...currentAnswersByChallengeId,
          [currentChallengeId]: nextDraft,
        }))
      }

      return nextDraft
    })
  }

  function updateChallengeState(partialState) {
    if (isCurrentChallengeResolved) return
    setChallengeState((currentState) => {
      const nextState = {
        ...currentState,
        ...partialState,
      }
      if (currentChallenge?.contentVersion === 2) {
        nextState.observationDeadlines = { ...partialState.observationDeadlines, ...currentState.observationDeadlines }
        nextState.progressiveClueVisibleCounts = { ...currentState.progressiveClueVisibleCounts }
        for (const [id, count] of Object.entries(partialState.progressiveClueVisibleCounts ?? {})) {
          nextState.progressiveClueVisibleCounts[id] = Math.max(count, currentState.progressiveClueVisibleCounts?.[id] ?? 1)
        }
        nextState.visualTimelineRevealedCount = Math.max(currentState.visualTimelineRevealedCount ?? 0, nextState.visualTimelineRevealedCount ?? 0)
      }

      if (currentChallengeId) {
        setChallengeStatesByChallengeId((currentStatesByChallengeId) => ({
          ...currentStatesByChallengeId,
          [currentChallengeId]: nextState,
        }))
      }

      return nextState
    })
  }

  function selectChallenge(challengeId, options = {}) {
    const { openResolvedFeedback = true } = options
    const nextChallenge = findChallengeById(challenges, challengeId)
    const nextFeedback = challengeResults[challengeId] ?? null

    if (!nextChallenge) {
      return
    }

    const nextDraftAnswer = resolveInitialDraftAnswer(
      nextChallenge,
      draftAnswersByChallengeId[nextChallenge.id] ?? null,
    )
    const nextChallengeState = resolveInitialChallengeState(
      nextChallenge,
      challengeStatesByChallengeId[nextChallenge.id] ?? null,
    )

    setCurrentChallengeId(nextChallenge.id)
    setDraftAnswer(nextDraftAnswer)
    setChallengeState(nextChallengeState)
    setDraftAnswersByChallengeId((currentAnswersByChallengeId) => ({
      ...currentAnswersByChallengeId,
      [nextChallenge.id]: nextDraftAnswer,
    }))
    setChallengeStatesByChallengeId((currentStatesByChallengeId) => ({
      ...currentStatesByChallengeId,
      [nextChallenge.id]: nextChallengeState,
    }))
    setIsHintVisible(false)
    setFeedback(openResolvedFeedback && nextFeedback ? nextFeedback : createFeedback(category))
    setFeedbackMode(openResolvedFeedback && nextFeedback ? 'history' : 'closed')
    setIsSubmitting(false)
  }

  function dismissFeedback() {
    setFeedback(createFeedback(category))
    setFeedbackMode('closed')
    setIsSubmitting(false)
  }

  function revealHint() {
    setIsHintVisible(true)
  }

  function submitChallenge() {
    if (!currentChallenge || isSubmitting || hasFeedback || isCurrentChallengeResolved) {
      return null
    }

    if (!canSubmitVisualChallenge(currentChallenge, challengeState, Date.now(), draftAnswer)) return null
    if (submittedIdsRef.current.has(currentChallenge.id)) return null
    submittedIdsRef.current.add(currentChallenge.id)

    setIsSubmitting(true)
    const evaluatedFeedback = evaluateChallenge({
      challenge: currentChallenge,
      draftAnswer,
      challengeState,
      category,
    })

    const nextFeedback = { ...evaluatedFeedback, playerAnswers: describePlayerAnswers(currentChallenge, draftAnswer) }

    setChallengeResults((currentResults) => ({
      ...currentResults,
      [currentChallenge.id]: nextFeedback,
    }))
    setFeedback(nextFeedback)
    setFeedbackMode('fresh')
    if (nextFeedback.isCorrect) {
      setSessionCorrectCount((count) => count + 1)
    } else {
      setSessionWrongCount((count) => count + 1)
    }
    setIsSubmitting(false)

    return nextFeedback
  }

  function goToNextChallenge({ submittedFeedback = null } = {}) {
    if (!currentChallenge || (!hasFeedback && !submittedFeedback)) {
      return null
    }

    // Final-round Continue can submit and advance in the same React batch,
    // before challengeResults and hasFeedback contain the new result.
    const nextResolvedChallengeIds = submittedFeedback
      ? [...new Set([...resolvedChallengeIds, submittedFeedback.attemptedChallengeId])]
      : resolvedChallengeIds

    if (nextResolvedChallengeIds.length >= totalChallenges) {
      setFeedback(createFeedback(category))
      setFeedbackMode('closed')
      setIsSubmitting(false)
      return null
    }

    const nextChallengeId = findNextUnresolvedChallengeId(
      challenges,
      nextResolvedChallengeIds,
      currentChallenge.id,
    )
    const nextChallenge = findChallengeById(challenges, nextChallengeId)

    if (!nextChallenge) {
      setFeedback(createFeedback(category))
      setFeedbackMode('closed')
      setIsSubmitting(false)
      return null
    }

    const nextDraftAnswer = resolveInitialDraftAnswer(
      nextChallenge,
      draftAnswersByChallengeId[nextChallenge.id] ?? null,
    )
    const nextChallengeState = resolveInitialChallengeState(
      nextChallenge,
      challengeStatesByChallengeId[nextChallenge.id] ?? null,
    )

    setCurrentChallengeId(nextChallenge.id)
    setDraftAnswer(nextDraftAnswer)
    setChallengeState(nextChallengeState)
    setDraftAnswersByChallengeId((currentAnswersByChallengeId) => ({
      ...currentAnswersByChallengeId,
      [nextChallenge.id]: nextDraftAnswer,
    }))
    setChallengeStatesByChallengeId((currentStatesByChallengeId) => ({
      ...currentStatesByChallengeId,
      [nextChallenge.id]: nextChallengeState,
    }))
    setIsHintVisible(false)
    setFeedback(createFeedback(category))
    setFeedbackMode('closed')
    setIsSubmitting(false)

    return nextChallenge
  }

  function restartSession() {
    resetChallengeState()
  }

  return {
    allChallengesResolved,
    challengeStatesByChallengeId,
    challengeNumber,
    challengeResults,
    currentChallenge,
    currentIndex,
    currentChallengeId,
    challengeState,
    dismissFeedback,
    draftAnswer,
    draftAnswersByChallengeId,
    feedback,
    feedbackMode,
    hasFeedback,
    isComplete,
    isCurrentChallengeResolved,
    isHintVisible,
    isSubmitting,
    progressLabel,
    resolvedChallengeCount,
    resolvedChallengeIds,
    selectChallenge,
    sessionCorrectCount: category?.id === 'cura-corpo'
      ? resolvedChallengeIds.filter((id) => challengeResults[id].isCorrect).length : sessionCorrectCount,
    sessionWrongCount: category?.id === 'cura-corpo'
      ? resolvedChallengeIds.filter((id) => !challengeResults[id].isCorrect).length : sessionWrongCount,
    subgameTotalCount: subgameStats.subgameTotalCount,
    currentSubgameNumber: subgameStats.currentSubgameNumber,
    subgamesPassedCount: subgameStats.subgamesPassedCount,
    subgamesFailedCount: subgameStats.subgamesFailedCount,
    revealHint,
    goToNextChallenge,
    restartSession,
    submitChallenge,
    totalChallenges,
    updateChallengeState,
    updateDraftAnswer,
  }
}
