import ChallengeAssetGallery from '../components/challenges/common/ChallengeAssetGallery.jsx'
import { ArtLabelsSolution } from '../components/challenges/templates/ArtLabelsChallenge.jsx'
import { TelaSolution } from '../components/challenges/templates/TelaChallenge.jsx'
import { withArtArchiveCatalog } from '../lib/artArchive.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ChallengeCompleted from '../components/challenges/ChallengeCompleted.jsx'
import ChallengeFeedback from '../components/challenges/ChallengeFeedback.jsx'
import ChallengeHintPanel from '../components/challenges/ChallengeHintPanel.jsx'
import ChallengeInfoModal from '../components/challenges/ChallengeInfoModal.jsx'
import ChallengeLayout from '../components/challenges/ChallengeLayout.jsx'
import ChallengeProgress from '../components/challenges/ChallengeProgress.jsx'
import ChallengeRenderer from '../components/challenges/ChallengeRenderer.jsx'
import ChallengeSelectorGrid from '../components/challenges/ChallengeSelectorGrid.jsx'
import ArtRoomResult from '../components/music-room/ArtRoomResult.jsx'
import ArtPrizeReveal from '../components/music-room/ArtPrizeReveal.jsx'
import CharacterPanel from '../components/music-room/CharacterPanel.jsx'
import HintModal from '../components/music-room/HintModal.jsx'
import MusicChallengeIntro from '../components/music-room/MusicChallengeIntro.jsx'
import MusicRoomNarrative from '../components/music-room/MusicRoomNarrative.jsx'
import MusicRoomVictoryModal from '../components/music-room/MusicRoomVictoryModal.jsx'
import ResultModal from '../components/music-room/ResultModal.jsx'
import RoomMapModal from '../components/music-room/RoomMapModal.jsx'
import RoomPlayLayout from '../components/music-room/RoomPlayLayout.jsx'
import SeriesFilmVictoryModal from '../components/music-room/SeriesFilmVictoryModal.jsx'
import { useBackgroundAudio } from '../hooks/useBackgroundAudio'
import { useCharacterComments } from '../hooks/useCharacterComments'
import { useChallengeSession } from '../hooks/useChallengeSession'
import { useFearEffects } from '../hooks/useFearEffects'
import { usePlayerState } from '../hooks/usePlayerState'
import { ART_ROOM_ID, buildArtRoomOutcome, getNewArtRoomAwards } from '../lib/artRoomRewards'
import { artRoomAmbientSrc, getArtRoomGameMusic } from '../lib/artRoomSoundtrack'
import { getCategoryWithContent } from '../lib/challengeData'
import { appGetChallengeContent } from '../lib/supabaseGameApi'
import { getRoomCharacterBySpeaker } from '../lib/roomSpeakers'
import { getRoomTransition } from '../lib/roomTransitions'
import { challengeTypeLabels } from '../lib/challengeRegistry'
import { getAttemptsRemaining, getLivesRemaining } from '../lib/playerStateSnapshot'
import {
  computeWeightedRoomScore,
  resolveChallengeCreditBaseReward,
  resolveChallengeCreditReward,
} from '../lib/challengeRewards'

const roomUnlockTargets = {}

function resolveWeightedScoreGroupConfig(category, challenge) {
  if (!category?.weightedScoring || !challenge) {
    return null
  }

  const quizType = challenge.quizSubType ?? challenge.type

  return category.weightedScoring.scoreGroups?.find((group) => {
    const matchesById = group.challengeIds?.includes(challenge.id)
    const matchesByType = group.quizTypes?.includes(quizType)

    return Boolean(matchesById || matchesByType)
  }) ?? null
}

function NotFoundState({ categoryId }) {
  return (
    <section className="rounded-[2rem] border border-rose-300/20 bg-slate-950/70 p-8 shadow-[0_0_80px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-rose-200/80">
        Categoria non trovata
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Nessuna sala disponibile per “{categoryId}”
      </h2>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
        Controlla l&apos;ID nel percorso oppure apri una sala reale dal file locale.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          className="inline-flex items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/12 px-5 py-3 text-sm font-semibold text-cyan-50 transition hover:border-cyan-200/60 hover:bg-cyan-400/20"
          to="/shadows"
        >
          Vai alla mappa
        </Link>
        <Link
          className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-amber-300/45 hover:text-amber-100"
          to="/dev"
        >
          Torna alla DevPage
        </Link>
      </div>
    </section>
  )
}

const HESITATION_AUDIO_PLAY_THRESHOLD = 3
const HESITATION_CLEAR_THRESHOLD = 2
const HESITATION_TIME_THRESHOLDS_MS = {
  hitster: 30_000,
  musical_chain: 40_000,
  image_option_matching: 90_000,
  column_reorder_matching: 90_000,
  card_matching: 90_000,
  memory_palette: 120_000,
  multi_round_quiz: 90_000,
  visual_timeline: 120_000,
  progressive_clue_rounds: 140_000,
  default: 50_000,
}

const HESITATION_TIME_THRESHOLDS_MS_BY_SUBTYPE = {
  love_matching: 60_000,
  dark_matching: 120_000,
}

function resolveHesitationDelayMs(challenge) {
  if (!challenge) {
    return HESITATION_TIME_THRESHOLDS_MS.default
  }

  const subTypeDelay = HESITATION_TIME_THRESHOLDS_MS_BY_SUBTYPE[challenge.quizSubType]

  if (subTypeDelay) {
    return subTypeDelay
  }

  return HESITATION_TIME_THRESHOLDS_MS[challenge.type] ?? HESITATION_TIME_THRESHOLDS_MS.default
}

const subgameLabels = {
  speedrun_characters: 'Speedrun',
  face_morph: 'Face morph',
  emoji_guess: 'Emoji',
  puzzle: 'Puzzle',
  got_matching: 'Game of Thrones',
  dark_matching: 'Dark',
  aib_matching: 'Alice in Borderland',
  st_matching: 'Stranger Things',
  love_matching: 'Love matching',
  citazioni: 'Citazioni',
  colonna_sonora: 'Colonne sonore',
  intruder: 'Intrusi',
  domande_aperte: 'Domande aperte',
  memory_palette: 'Memory palette',
  timed_detail: 'Dettagli',
  color_intruder: 'Colori',
  garment_names: 'Guardaroba',
  style_moodboard: 'Stili',
  styling_error: 'Errore styling',
  hitster_style: 'Hitster style',
  iconic_outfits: 'Outfit iconici',
  photo_filters: 'Filtri',
  photo_supports: 'Supporti',
  makeup_names: 'Makeup',
  product_names: 'Prodotti',
  fragrance_families: 'Profumi',
  dupe_original: 'Dupe o originale',
  brand_emoji: 'Brand emoji',
  brand_clues: 'Brand a indizi',
  brand_products: 'Brand prodotti',
  general_culture: 'Cultura generale',
}

function getChallengeSubgameId(challenge) {
  return challenge?.quizSubType || challenge?.type || ''
}

function getCategoryChallengeSubgameId(category, challenge) {
  return resolveWeightedScoreGroupConfig(category, challenge)?.id ?? getChallengeSubgameId(challenge)
}


function getChallengeNavigationId(category, challenge) {
  return getCategoryChallengeSubgameId(category, challenge)
}

function getChallengeSubgameLabel(category, challenge) {
  const weightedGroup = resolveWeightedScoreGroupConfig(category, challenge)
  if (weightedGroup?.label) {
    return weightedGroup.label
  }

  const subgameId = getCategoryChallengeSubgameId(category, challenge)

  return subgameLabels[subgameId] ?? challenge?.title ?? challengeTypeLabels[challenge?.type] ?? 'Sottogioco'
}

function computeSessionSubgameSummary(category, challengeResults = {}, weightedResult = null) {
  const challenges = category?.challenges ?? []

  if (!challenges.length) {
    return {
      totalSubgames: 0,
      completedSubgames: 0,
      passedSubgames: 0,
      failedSubgames: 0,
    }
  }

  const subgameChallengeIds = challenges.reduce((accumulator, challenge) => {
    const subgameId = getCategoryChallengeSubgameId(category, challenge)

    if (!accumulator[subgameId]) {
      accumulator[subgameId] = []
    }

    accumulator[subgameId].push(challenge.id)
    return accumulator
  }, {})

  let completedSubgames = 0
  let passedSubgames = 0
  let failedSubgames = 0

  Object.entries(subgameChallengeIds).forEach(([subgameId, challengeIds]) => {
    const feedbackList = challengeIds
      .map((challengeId) => challengeResults[challengeId] ?? null)
      .filter(Boolean)

    if (feedbackList.length !== challengeIds.length) {
      return
    }

    completedSubgames += 1

    const weightedGroupOutcome = weightedResult?.groupResults?.[subgameId]
    const isSubgamePassing = typeof weightedGroupOutcome?.isPassing === 'boolean'
      ? weightedGroupOutcome.isPassing
      : feedbackList.every((feedback) => feedback.isCorrect)

    if (isSubgamePassing) {
      passedSubgames += 1
      return
    }

    failedSubgames += 1
  })

  return {
    totalSubgames: Object.keys(subgameChallengeIds).length,
    completedSubgames,
    passedSubgames,
    failedSubgames,
  }
}

function DailyLimitOverlay() {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[1.75rem] bg-slate-950/85 backdrop-blur-sm">
      <div className="mx-4 max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-200/80">
          Limite raggiunto
        </p>
        <h3 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Sessione bloccata per oggi
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Non hai piu tentativi o vite disponibili per proseguire oggi. Riprova domani.
        </p>
      </div>
    </div>
  )
}

const ERROR_OPACITIES = [0.38, 0.52, 0.66]

function ZoneChallengeNavigator({
  currentChallengeId,
  challenges,
  challengeResults = {},
  onSelect,
  label = 'Prove della zona',
  vertical = false,
}) {
  if (challenges.length <= 1) {
    return null
  }

  return (
    <div className={[
      vertical
        ? 'flex flex-col items-stretch gap-2'
        : 'mb-4 flex flex-wrap items-center gap-2',
    ].join(' ')}>
      <span className={[
        'text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-slate-300/75',
        vertical ? 'mb-1 text-center' : 'mr-2',
      ].join(' ')}>
        {label}
      </span>
      {challenges.map((challenge, index) => {
        const isActive = challenge.id === currentChallengeId
        const challengeFeedback = challengeResults[challenge.id] ?? null
        const isPassed = Boolean(challengeFeedback?.isCorrect)
        const isFailed = Boolean(challengeFeedback && !challengeFeedback.isCorrect)

        return (
          <button
            key={challenge.id}
            aria-pressed={isActive}
            className={[
              'inline-flex min-w-10 items-center justify-center rounded-full border px-3 py-1.5 text-xs font-semibold transition',
              vertical ? 'w-full min-h-10 px-0' : '',
              isActive
                ? 'border-amber-200/70 bg-amber-300/18 text-amber-50'
                : isPassed
                  ? 'border-emerald-300/35 bg-emerald-400/10 text-emerald-100 hover:border-emerald-200/55'
                  : isFailed
                    ? 'border-rose-300/35 bg-rose-400/10 text-rose-100 hover:border-rose-200/55'
                  : 'border-white/12 bg-white/5 text-slate-100 hover:border-cyan-300/45 hover:text-cyan-100',
            ].join(' ')}
            onClick={() => onSelect(challenge.id)}
            title={challenge.title}
            type="button"
          >
            {index + 1}
          </button>
        )
      })}
    </div>
  )
}

function SubgameNavigator({ currentSubgameId, lockedSubgameIds = [], onSelect, resolvedChallengeIds, subgames, compactDesktop }) {
  if (subgames.length <= 1) {
    return null
  }

  return (
    <nav aria-label="Sottogiochi della zona"
      className={`space-y-2 rounded-[1.4rem] border border-slate-800 bg-slate-900/60 px-4 py-4 ${compactDesktop ? 'art-index lg:space-y-0 lg:py-2.5' : ''}`}>
      <p className={`text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-slate-300/75 ${compactDesktop ? 'lg:sr-only' : ''}`}>
        Sottogiochi della zona
      </p>
      <div className="flex flex-wrap gap-2">
        {subgames.map((subgame) => {
          const isActive = subgame.id === currentSubgameId
          const isLocked = lockedSubgameIds.includes(subgame.id) && !isActive
          const completedCount = subgame.challengeIds.filter((challengeId) => resolvedChallengeIds.includes(challengeId)).length

          return (
            <button
              key={subgame.id}
              aria-pressed={isActive}
              disabled={isLocked}
              className={[
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition disabled:cursor-not-allowed disabled:opacity-45',
                isActive
                  ? 'border-amber-200/70 bg-amber-300/18 text-amber-50'
                  : 'border-white/12 bg-white/5 text-slate-100 hover:border-cyan-300/45 hover:text-cyan-100',
              ].join(' ')}
              onClick={() => onSelect(subgame.id)}
              type="button"
            >
              <span>{subgame.label}</span>
              <span className="rounded-full bg-black/20 px-2 py-0.5 text-[10px] tracking-[0.14em] text-slate-300/85">
                {completedCount}/{subgame.challengeIds.length}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function PlayCategorySession({ category, preferredChallengeId, reviewingRoomEnd, onReviewRoomEnd }) {
  const navigate = useNavigate()
  const [infoModalChallengeId, setInfoModalChallengeId] = useState('')
  const [isRoomMapVisible, setIsRoomMapVisible] = useState(false)
  const [hintModalChallengeId, setHintModalChallengeId] = useState('')
  const audioPlayCountRef = useRef(0)
  const challengeMediaRef = useRef(null)
  const hesitationFiredRef = useRef(false)
  const clearCountRef = useRef(0)
  const prevTextAnswerRef = useRef('')
  const hesitationTimerRef = useRef(null)
  const {
    applyChallengeFeedbackOutcome,
    isMusicEnabled,
    playerState,
    registerRoomOutcome,
    spendCredits,
    registerQuizAttempt,
    markRoomIntroSeen,
    markSubgameIntrosSeen,
    markVictoryModalSeen,
    canAttemptQuiz,
    getCredits,
    isRoomIntroPending,
    queuePendingBridge,
    syncActiveSessionSnapshot,
  } = usePlayerState()
  const { activePanel, resultComment, showComment, dismissPanel, clearResultComment } = useCharacterComments(
    category.characterComments,
    category.characters,
  )
  const { isFearActive, fearEffectKey, stopWrongAnswerEffect, triggerWrongAnswerEffect } = useFearEffects(category, isMusicEnabled)
  const persistedSession = playerState.activeSession?.categoryId === category.id
    ? playerState.activeSession
    : null
  const roomProgress = playerState.roomProgress[category.id] ?? null
  const completedSession = !persistedSession ? roomProgress?.lastCompletedSession : null
  const completedResults = completedSession?.challengeResults ?? {}
  const archivedChallengeId = [preferredChallengeId, completedSession?.currentChallengeId]
    .find((id) => completedResults[id]) ?? Object.keys(completedResults)[0] ?? ''
  const archivedSession = completedSession
    ? {
        ...completedSession,
        categoryId: category.id,
        sessionCorrectCount: completedSession.correctCount ?? 0,
        sessionWrongCount: completedSession.wrongCount ?? 0,
        currentChallengeId: archivedChallengeId || category.challenges[0]?.id || '',
      }
    : null
  const {
    challengeStatesByChallengeId,
    challengeResults,
    challengeNumber,
    currentChallengeId,
    challengeState,
    currentChallenge,
    dismissFeedback,
    draftAnswer,
    draftAnswersByChallengeId,
    feedback,
    feedbackMode,
    goToNextChallenge,
    hasFeedback,
    isComplete,
    allChallengesResolved,
    isCurrentChallengeResolved,
    isHintVisible,
    isSubmitting,
    progressLabel,
    resolvedChallengeCount,
    resolvedChallengeIds,
    selectChallenge,
    sessionCorrectCount,
    sessionWrongCount,
    revealHint,
    submitChallenge,
    totalChallenges,
    updateChallengeState,
    updateDraftAnswer,
  } = useChallengeSession(category, archivedSession ? archivedChallengeId : preferredChallengeId, persistedSession ?? archivedSession)
  const hasPersistedOutcomeRef = useRef(false)
  const isPersistingOutcomeRef = useRef(false)
  const immediateUnlockTargets = useMemo(
    () => roomUnlockTargets[category.id] ?? [],
    [category.id],
  )
  const roomTransition = getRoomTransition(category.id)
  const isMusicRoom = category.id === 'musica'
  const isArtRoom = category.id === ART_ROOM_ID
  const artGroupCount = isArtRoom ? category.weightedScoring.scoreGroups.length : 0
  const artPassingCount = isArtRoom ? Math.ceil(category.weightedScoring.passingThreshold * artGroupCount) : 0
  const isImmersiveRoom = Boolean(category.mapHotspots?.length)
  const hasWeightedScoring = Boolean(category.weightedScoring)
  const currentRoomProgress = roomProgress
  const archivedRoomReadOnly = Boolean(archivedSession)
  const [newArtAwards, setNewArtAwards] = useState(null)
  const pendingBridge = playerState.transitionState?.pendingBridge ?? null
  const victoryModalAlreadySeen = currentRoomProgress?.victoryModalSeen ?? false
  const weightedResult = useMemo(() => {
    if (!hasWeightedScoring) return null
    const feedbackMap = new Map(Object.entries(challengeResults))
    return computeWeightedRoomScore(category, feedbackMap)
  }, [category, challengeResults, hasWeightedScoring])
  const artRoomOutcome = useMemo(() => isArtRoom && weightedResult && !archivedRoomReadOnly
    ? buildArtRoomOutcome(category, weightedResult)
    : null, [archivedRoomReadOnly, category, isArtRoom, weightedResult])
  const artRoomResult = archivedRoomReadOnly ? completedSession.outcomeSummary?.artRoomRewards : artRoomOutcome
  const canShowArtRoomResult = Boolean(isArtRoom && artRoomResult && (archivedRoomReadOnly || isComplete))
  const roomOutcomeSummary = useMemo(() => {
    if (!weightedResult) {
      return null
    }

    return {
      weightedScore: weightedResult.weightedScore,
      passedByScore: weightedResult.isPassing,
      subPrizesWon: weightedResult.subPrizesWon,
      typeResults: weightedResult.typeResults,
      groupResults: weightedResult.groupResults,
      ...(artRoomOutcome ? { artRoomRewards: artRoomOutcome } : {}),
    }
  }, [artRoomOutcome, weightedResult])
  const sessionSubgameSummary = useMemo(
    () => computeSessionSubgameSummary(category, challengeResults, weightedResult),
    [category, challengeResults, weightedResult],
  )
  const displaySessionCorrectCount = sessionSubgameSummary.passedSubgames
  const displaySessionWrongCount = sessionSubgameSummary.failedSubgames
  const displayProgressLabel = sessionSubgameSummary.totalSubgames
    ? `Sottogiochi completati ${sessionSubgameSummary.completedSubgames} di ${sessionSubgameSummary.totalSubgames}`
    : progressLabel
  const earlyMusicVictory = isMusicRoom && sessionCorrectCount >= 8 && !isComplete && !hasFeedback && !victoryModalAlreadySeen
  const nonWeightedSubgamePass =
    sessionSubgameSummary.totalSubgames > 0 &&
    sessionSubgameSummary.completedSubgames === sessionSubgameSummary.totalSubgames &&
    sessionSubgameSummary.failedSubgames === 0
  const passedRoom = hasWeightedScoring
    ? (weightedResult?.isPassing ?? false)
    : isMusicRoom
      ? sessionCorrectCount >= 8
      : nonWeightedSubgamePass
  const shouldShowRoomVictoryModal =
    earlyMusicVictory ||
    (!isArtRoom && isComplete && passedRoom && !victoryModalAlreadySeen)
  const roomTransitionTargetUnlocked = roomTransition
    ? playerState.unlockedCategoryIds.includes(roomTransition.targetCategoryId)
    : false
  const shouldTriggerBridgeTransition =
    !reviewingRoomEnd &&
    isComplete &&
    Boolean(roomTransition) &&
    !roomTransitionTargetUnlocked &&
    !shouldShowRoomVictoryModal &&
    (!pendingBridge ||
      (pendingBridge.sourceCategoryId === category.id && !pendingBridge.bridgeCompletedAt))
  const currentZoneId = currentChallenge?.zoneId ?? ''
  const currentScoreGroupId = getCategoryChallengeSubgameId(category, currentChallenge)
  const currentSubgameId = getChallengeNavigationId(category, currentChallenge)
  const zoneChallengeMap = useMemo(
    () =>
      category.challenges.reduce((accumulator, challenge) => {
        if (!challenge.zoneId) {
          return accumulator
        }

        if (!accumulator[challenge.zoneId]) {
          accumulator[challenge.zoneId] = []
        }

        accumulator[challenge.zoneId].push(challenge.id)
        return accumulator
      }, {}),
    [category.challenges],
  )
  const zoneSubgameMap = useMemo(
    () =>
      category.challenges.reduce((accumulator, challenge) => {
        if (!challenge.zoneId) {
          return accumulator
        }

        const zoneId = challenge.zoneId
        const subgameId = getChallengeNavigationId(category, challenge)

        if (!accumulator[zoneId]) {
          accumulator[zoneId] = []
        }

        let existingSubgame = accumulator[zoneId].find((subgame) => subgame.id === subgameId)

        if (!existingSubgame) {
          existingSubgame = {
            id: subgameId,
            label: getChallengeSubgameLabel(category, challenge),
            scoreGroupId: getCategoryChallengeSubgameId(category, challenge),
            challengeIds: [],
          }
          accumulator[zoneId].push(existingSubgame)
        }

        existingSubgame.challengeIds.push(challenge.id)
        return accumulator
      }, {}),
    [category],
  )
  const currentZoneChallenges = useMemo(
    () => (zoneChallengeMap[currentZoneId] ?? [])
      .map((challengeId) => category.challenges.find((challenge) => challenge.id === challengeId) ?? null)
      .filter(Boolean),
    [category.challenges, currentZoneId, zoneChallengeMap],
  )
  const currentZoneSubgames = useMemo(
    () => zoneSubgameMap[currentZoneId] ?? [],
    [currentZoneId, zoneSubgameMap],
  )
  const currentSubgameChallenges = useMemo(
    () => currentZoneChallenges.filter((challenge) => getChallengeNavigationId(category, challenge) === currentSubgameId),
    [category, currentSubgameId, currentZoneChallenges],
  )
  const resumableGroups = new Set(Object.entries(weightedResult?.groupResults ?? {})
    .filter(([id, result]) => {
      const challenges = category.challenges.filter((challenge) => getCategoryChallengeSubgameId(category, challenge) === id)
      const resolvedCount = challenges.filter((challenge) => challengeResults[challenge.id]).length
      return resolvedCount > 0 && resolvedCount < result.total
    })
    .map(([id]) => id))
  const canContinueCurrentSubgame = resumableGroups.has(currentScoreGroupId)
  const newSubgamesLocked = !archivedRoomReadOnly && !canAttemptQuiz() && !isComplete

  useEffect(() => {
    if (!shouldTriggerBridgeTransition || !roomTransition) {
      return
    }

    queuePendingBridge({
      sourceCategoryId: category.id,
      targetCategoryId: roomTransition.targetCategoryId,
    })

    navigate('/bridge', { replace: true })
  }, [category.id, navigate, queuePendingBridge, roomTransition, shouldTriggerBridgeTransition])

  useEffect(() => {
    const shouldPersist = !archivedRoomReadOnly && (isComplete || earlyMusicVictory)
    if (!shouldPersist || hasPersistedOutcomeRef.current || isPersistingOutcomeRef.current) {
      return
    }

    isPersistingOutcomeRef.current = true
    void registerRoomOutcome({
      categoryId: category.id,
      challengeResults,
      challengeStatesByChallengeId,
      correctCount: sessionCorrectCount,
      currentChallengeId,
      draftAnswersByChallengeId,
      wrongCount: sessionWrongCount,
      totalChallenges,
      passedOverride: passedRoom,
      outcomeSummary: roomOutcomeSummary,
      unlockedCategoryIds: immediateUnlockTargets,
    }).then((result) => {
      hasPersistedOutcomeRef.current = result?.ok !== false
      isPersistingOutcomeRef.current = false
    })
  }, [
    category.id,
    challengeResults,
    challengeStatesByChallengeId,
    draftAnswersByChallengeId,
    earlyMusicVictory,
    currentChallengeId,
    immediateUnlockTargets,
    archivedRoomReadOnly,
    isComplete,
    passedRoom,
    registerRoomOutcome,
    roomOutcomeSummary,
    sessionCorrectCount,
    sessionWrongCount,
    totalChallenges,
  ])

  function handleContinue(submittedFeedback = null) {
    const finishingArtRoom = isArtRoom &&
      (allChallengesResolved || (submittedFeedback && resolvedChallengeCount === totalChallenges - 1))
    if (finishingArtRoom) onReviewRoomEnd(false)

    stopWrongAnswerEffect()
    setNewArtAwards(null)
    setIsRoomMapVisible(false)
    setHintModalChallengeId('')
    setInfoModalChallengeId('')
    dismissPanel()
    clearResultComment()
    goToNextChallenge({ submittedFeedback })
  }

  function handleSubmit(event, { continueToNext = false } = {}) {
    event.preventDefault()
    if (archivedRoomReadOnly || (!canAttemptQuiz() && !canContinueCurrentSubgame)) return
    if (challengeMediaRef.current) {
      const mediaElements = challengeMediaRef.current.querySelectorAll('audio, video')
      mediaElements.forEach((mediaElement) => {
        mediaElement.pause()
        mediaElement.currentTime = 0
      })
    }

    const nextFeedback = submitChallenge()

    if (!nextFeedback) {
      return
    }

    const feedbackChallenge =
      category.challenges.find((challenge) => challenge.id === nextFeedback.attemptedChallengeId) ?? currentChallenge
    const nextChallengeResults = {
      ...challengeResults,
      [nextFeedback.attemptedChallengeId]: nextFeedback,
    }
    const feedbackSubgameId = getCategoryChallengeSubgameId(category, feedbackChallenge)
    const feedbackSubgameChallenges = category.challenges.filter(
      (challenge) => getCategoryChallengeSubgameId(category, challenge) === feedbackSubgameId,
    )
    const isFirstAttemptInSubgame = feedbackSubgameChallenges.every(
      (challenge) => !challengeResults[challenge.id],
    )
    const isSubgameResolved = feedbackSubgameChallenges.every(
      (challenge) => Boolean(nextChallengeResults[challenge.id]),
    )
    const awardedCredits = resolveChallengeCreditReward(feedbackChallenge, nextFeedback)
    let consumeLife = !nextFeedback.isCorrect
    let earnedArtAwards = null

    if (hasWeightedScoring) {
      if (isFirstAttemptInSubgame) {
        registerQuizAttempt()
      }

      consumeLife = false

      if (isSubgameResolved) {
        const nextWeightedResult = computeWeightedRoomScore(
          category,
          new Map(Object.entries(nextChallengeResults)),
        )
        consumeLife = nextWeightedResult.groupResults[feedbackSubgameId]?.isPassing === false
        if (isArtRoom) {
          earnedArtAwards = getNewArtRoomAwards(artRoomOutcome, buildArtRoomOutcome(category, nextWeightedResult))
          setNewArtAwards(earnedArtAwards)
        }
      }
    } else {
      registerQuizAttempt()
    }

    applyChallengeFeedbackOutcome({
      awardedCredits,
      consumeLife,
      categoryId: category.id,
      challengeId: feedbackChallenge.id,
      challengeTitle: feedbackChallenge.title,
    })

    if (continueToNext && !earnedArtAwards) {
      handleContinue(nextFeedback)
      return
    }

    if (nextFeedback.isCorrect) {
      showComment('onCorrect')
    } else {
      triggerWrongAnswerEffect()
      showComment('onWrong')
    }
  }

  // Scope key: resets per track/stage for hitster/musical_chain, per question otherwise.
  const hesitationScopeKey = useMemo(() => {
    const type = currentChallenge?.type
    if (type === 'hitster') {
      return `${currentChallengeId ?? ''}-t${challengeState.hitsterRevealedTrackCount ?? 0}`
    }
    if (type === 'musical_chain') {
      return `${currentChallengeId ?? ''}-s${challengeState.musicalChainStageIndex ?? 0}`
    }
    return currentChallengeId ?? ''
  }, [
    currentChallengeId,
    currentChallenge?.type,
    challengeState.hitsterRevealedTrackCount,
    challengeState.musicalChainStageIndex,
  ])

  // Reset all hesitation counters when scope changes (new question / new track / new stage).
  useEffect(() => {
    audioPlayCountRef.current = 0
    hesitationFiredRef.current = false
    clearCountRef.current = 0
    prevTextAnswerRef.current = ''
  }, [hesitationScopeKey])

  const handleAudioPlay = useCallback(() => {
    audioPlayCountRef.current += 1
    if (audioPlayCountRef.current >= HESITATION_AUDIO_PLAY_THRESHOLD && !hesitationFiredRef.current) {
      hesitationFiredRef.current = true
      showComment('onHesitation')
    }
  }, [showComment])

  // Trigger hesitation when user blanks the answer field HESITATION_CLEAR_THRESHOLD times.
  useEffect(() => {
    const currentText = draftAnswer?.textAnswer ?? ''
    if (prevTextAnswerRef.current.trim() !== '' && currentText.trim() === '') {
      clearCountRef.current += 1
      if (clearCountRef.current >= HESITATION_CLEAR_THRESHOLD && !hesitationFiredRef.current) {
        hesitationFiredRef.current = true
        showComment('onHesitation')
      }
    }
    prevTextAnswerRef.current = currentText
  }, [draftAnswer?.textAnswer, showComment])

  function handleHintReveal() {
    if (archivedRoomReadOnly || isCurrentChallengeResolved || (!canAttemptQuiz() && !canContinueCurrentSubgame)) return
    const cost = currentChallenge?.hintCost ?? 15
    if (!isHintVisible && !spendCredits(cost, { kind: 'hint', label: 'Acquisto indizio', categoryId: category.id, challengeId: currentChallengeId })) return

    revealHint()

    if (!isHintVisible) {
      showComment('onHintUsed')
    }
  }

  function buyArtHint(cost, label) {
    return spendCredits(cost, { kind: 'hint', label, categoryId: category.id, challengeId: currentChallengeId })
  }

  function openHintModal() {
    setInfoModalChallengeId('')
    setHintModalChallengeId(currentChallengeId)
  }

  function openInfoModal() {
    setHintModalChallengeId('')
    setInfoModalChallengeId(currentChallengeId)
  }

  const shouldShowRoomIntro = isImmersiveRoom && !archivedRoomReadOnly && isRoomIntroPending(category.id) && (canAttemptQuiz() || Boolean(persistedSession))
  const currentIntroKey = JSON.stringify([currentZoneId, currentSubgameId])
  const [legacyIntroKey] = useState(() => {
    if (!persistedSession || roomProgress?.seenSubgameIntroKeys) return null
    const saved = category.challenges.find((challenge) => challenge.id === persistedSession.currentChallengeId)
    return saved?.zoneId ? JSON.stringify([saved.zoneId, getChallengeNavigationId(category, saved)]) : null
  })
  const guardian = getRoomCharacterBySpeaker(category.characters, 'guardian')
  const hotspot = category.mapHotspots?.find((entry) => entry.id === currentZoneId)
  const introText = currentSubgameChallenges.find((challenge) => challenge.subgameIntroText)?.subgameIntroText ||
    hotspot?.introPrompt || hotspot?.description || currentChallenge?.prompt
  const shouldShowSubgameIntro = Boolean(
    isImmersiveRoom && guardian && introText && currentZoneId && currentSubgameId &&
    !archivedRoomReadOnly && !hasFeedback && !newSubgamesLocked &&
    !currentSubgameChallenges.some((challenge) => challengeResults[challenge.id]) &&
    currentIntroKey !== legacyIntroKey &&
    !roomProgress?.seenSubgameIntroKeys?.includes(currentIntroKey),
  )
  const visualCheckpointRef = useRef('')

  useEffect(() => {
    // A round game can finish and open the next introduction in the same render.
    const deferSubgameIntro = shouldShowSubgameIntro && (!isArtRoom || !persistedSession)
    if (isComplete || earlyMusicVictory || !currentChallenge || shouldShowRoomIntro || deferSubgameIntro || archivedRoomReadOnly || (!persistedSession && newSubgamesLocked)) {
      return
    }

    const compactDraftAnswersByChallengeId = Object.fromEntries(
      Object.entries(draftAnswersByChallengeId).flatMap(([id, draft]) => {
        if (!draft) return []
        const c = {}
        if (draft.selectedChoiceId) c.selectedChoiceId = draft.selectedChoiceId
        if (draft.selectedItemId) c.selectedItemId = draft.selectedItemId
        if (draft.textAnswer) c.textAnswer = draft.textAnswer
        if (draft.titleAnswer) c.titleAnswer = draft.titleAnswer
        if (draft.authorAnswer) c.authorAnswer = draft.authorAnswer
        if (draft.orderedItemIds?.length) c.orderedItemIds = draft.orderedItemIds
        if (draft.sequenceOrderIds?.length) c.sequenceOrderIds = draft.sequenceOrderIds
        if (draft.faceMorphAnswers?.some(Boolean)) c.faceMorphAnswers = draft.faceMorphAnswers
        if (Object.keys(draft.speedrunAnswers ?? {}).length) c.speedrunAnswers = draft.speedrunAnswers
        if (draft.speedrunSkippedIds?.length) c.speedrunSkippedIds = draft.speedrunSkippedIds
        if (Object.keys(draft.imageOptionSelections ?? {}).length) c.imageOptionSelections = draft.imageOptionSelections
        if (draft.imageOptionItemOrderIds?.length) c.imageOptionItemOrderIds = draft.imageOptionItemOrderIds
        if (draft.imageOptionSourceOrderIds?.length) c.imageOptionSourceOrderIds = draft.imageOptionSourceOrderIds
        if (draft.columnOrders?.some((col) => col?.length > 0)) c.columnOrders = draft.columnOrders
        if (Object.keys(draft.columnBonusNames ?? {}).length) c.columnBonusNames = draft.columnBonusNames
        if (Object.keys(draft.cardSelections ?? {}).length) c.cardSelections = draft.cardSelections
        if (draft.hitsterTrackOrderIds?.some(Boolean)) c.hitsterTrackOrderIds = draft.hitsterTrackOrderIds
        if (Object.keys(draft.hitsterTrackAnswers ?? {}).length) c.hitsterTrackAnswers = draft.hitsterTrackAnswers
        if (Object.keys(draft.memoryPaletteSelections ?? {}).length) c.memoryPaletteSelections = draft.memoryPaletteSelections
        if (Object.keys(draft.multiRoundAnswers ?? {}).length) c.multiRoundAnswers = draft.multiRoundAnswers
        if (draft.visualTimelineOrderIds?.length) c.visualTimelineOrderIds = draft.visualTimelineOrderIds
        if (Object.keys(draft.visualTimelineStyleAnswers ?? {}).length) c.visualTimelineStyleAnswers = draft.visualTimelineStyleAnswers
        if (Object.keys(draft.progressiveClueAnswers ?? {}).length) c.progressiveClueAnswers = draft.progressiveClueAnswers
        if (draft.contentVersion === 2) {
          c.contentVersion = 2
          c.roundCursor = draft.roundCursor ?? 0
          c.lockedRounds = draft.lockedRounds ?? {}
          c.roundChoiceOrders = draft.roundChoiceOrders ?? {}
          c.visualTimelineSlots = draft.visualTimelineSlots ?? {}
          c.visualTimelineDecadeAnswers = draft.visualTimelineDecadeAnswers ?? {}
          if (draft.mazeExploredCells) c.mazeExploredCells = draft.mazeExploredCells
          if (draft.mazeEncounterSeen) c.mazeEncounterSeen = draft.mazeEncounterSeen
          if (draft.artPieceOrder) c.artPieceOrder = draft.artPieceOrder
          if (draft.artTools) c.artTools = draft.artTools
        }
        return Object.keys(c).length ? [[id, c]] : []
      }),
    )

    const compactChallengeStatesByChallengeId = Object.fromEntries(
      Object.entries(challengeStatesByChallengeId).filter(([, s]) =>
        s &&
        (s.revealedStageCount !== 0 ||
          s.musicalChainStageIndex !== 0 ||
          s.hitsterRevealedTrackCount !== 0 ||
          s.speedrunCurrentIndex !== 0 ||
          s.speedrunTimeRemaining !== 0 ||
          s.speedrunStarted ||
          s.visualTimelineRevealedCount > 0 ||
          Object.keys(s.progressiveClueVisibleCounts ?? {}).length > 0 ||
          Object.keys(s.observationDeadlines ?? {}).length > 0),
      ),
    )

    // Locking, observing and revealing are irreversible: use the provider's immediate save path.
    const checkpoint = (category.id === 'cura-corpo' || isArtRoom) ? JSON.stringify([
      currentChallengeId, challengeResults, compactChallengeStatesByChallengeId,
      Object.entries(compactDraftAnswersByChallengeId).map(([id, draft]) => [id,
        draft.lockedRounds, draft.roundCursor, draft.roundChoiceOrders,
        draft.visualTimelineSlots, draft.mazeEncounterSeen, draft.artTools]),
    ]) : ''
    const saveCheckpoint = Boolean(checkpoint && checkpoint !== visualCheckpointRef.current)
    visualCheckpointRef.current = checkpoint

    syncActiveSessionSnapshot(
      {
        categoryId: category.id,
        currentChallengeId,
        challengeResults,
        challengeStatesByChallengeId: compactChallengeStatesByChallengeId,
        draftAnswersByChallengeId: compactDraftAnswersByChallengeId,
        sessionCorrectCount,
        sessionWrongCount,
      },
      { debounced: !saveCheckpoint },
    )
  }, [
    category.id,
    challengeResults,
    challengeStatesByChallengeId,
    currentChallenge,
    currentChallengeId,
    draftAnswersByChallengeId,
    isComplete,
    isArtRoom,
    resolvedChallengeIds,
    sessionCorrectCount,
    sessionWrongCount,
    shouldShowRoomIntro,
    shouldShowSubgameIntro,
    newSubgamesLocked,
    earlyMusicVictory,
    persistedSession,
    syncActiveSessionSnapshot,
    archivedRoomReadOnly,
  ])

  const challengeMapLocked = newSubgamesLocked && !canContinueCurrentSubgame
  const currentChallengeLocked =
    challengeMapLocked &&
    !hasFeedback &&
    !isCurrentChallengeResolved

  // Trigger hesitation after a time threshold if the user hasn't answered yet.
  useEffect(() => {
    const isSpeedrunChallenge = currentChallenge?.type === 'speedrun_characters'

    if (!currentChallenge || hasFeedback || isComplete || isCurrentChallengeResolved || archivedRoomReadOnly || shouldShowSubgameIntro || isSpeedrunChallenge) {
      if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current)
      return
    }
    const delay = resolveHesitationDelayMs(currentChallenge)
    const id = setTimeout(() => {
      if (!hesitationFiredRef.current) {
        hesitationFiredRef.current = true
        showComment('onHesitation')
      }
    }, delay)
    hesitationTimerRef.current = id
    return () => clearTimeout(id)
  }, [hesitationScopeKey, hasFeedback, isComplete, currentChallenge, isCurrentChallengeResolved, archivedRoomReadOnly, shouldShowSubgameIntro, showComment])

  const ambientAudioSrc = (isArtRoom && artRoomAmbientSrc) || category.ambientAudioSrc || '/audio/bg_music_room.mp3'
  const artGameMusic = isArtRoom ? getArtRoomGameMusic(currentChallenge, draftAnswer) : null
  const roundMusicSrc = artGameMusic?.src || currentChallenge?.roundMusicSrc
  const shouldPlayRoundMusic =
    isImmersiveRoom &&
    isMusicEnabled &&
    Boolean(roundMusicSrc) &&
    !shouldShowRoomIntro &&
    !shouldShowSubgameIntro &&
    !isRoomMapVisible &&
    !hasFeedback &&
    !isComplete &&
    !isCurrentChallengeResolved &&
    !currentChallengeLocked &&
    !archivedRoomReadOnly
  const shouldPlayAmbientAudio =
    isImmersiveRoom &&
    isMusicEnabled &&
    !shouldShowRoomIntro &&
    !shouldPlayRoundMusic

  useBackgroundAudio({ src: ambientAudioSrc, volume: isFearActive ? 0.015 : 0.15 }, shouldPlayAmbientAudio)
  useBackgroundAudio({
    src: roundMusicSrc,
    loopAfterSrc: artGameMusic?.loopAfterSrc,
    volume: isFearActive ? 0.018 : (artGameMusic?.volume ?? 0.18),
  }, shouldPlayRoundMusic && !artGameMusic?.pause)

  // Immersive room intro narrative gate (shown once)
  if (shouldShowRoomIntro) {
    return (
      <MusicRoomNarrative
        category={category}
        onComplete={() => markRoomIntroSeen(category.id)}
      />
    )
  }

  if (canShowArtRoomResult && !reviewingRoomEnd) {
    return (
      <ArtRoomResult
        outcome={artRoomResult}
        onReview={archivedRoomReadOnly ? () => onReviewRoomEnd(true) : null}
      />
    )
  }

  // Show special victory modal when passing threshold reached
  if (shouldShowRoomVictoryModal && !reviewingRoomEnd) {
    if (category.id === 'serie-film' || category.id === 'cura-corpo') {
      return (
        <SeriesFilmVictoryModal
          category={category}
          onClose={() => markVictoryModalSeen(category.id)}
          sessionCorrectCount={sessionCorrectCount}
          sessionWrongCount={sessionWrongCount}
          totalChallenges={totalChallenges}
          wonSubPrizeIds={weightedResult?.subPrizesWon ?? []}
        />
      )
    }

    return (
      <MusicRoomVictoryModal
        category={category}
        sessionCorrectCount={sessionCorrectCount}
        sessionWrongCount={sessionWrongCount}
        totalChallenges={totalChallenges}
        onClose={() => markVictoryModalSeen(category.id)}
      />
    )
  }

  if (isComplete && !archivedRoomReadOnly && !reviewingRoomEnd) {
    if (shouldTriggerBridgeTransition) {
      return (
        <section className="space-y-6 rounded-[2rem] border border-amber-300/20 bg-slate-950/75 p-8 shadow-[0_0_90px_rgba(8,145,178,0.08)] backdrop-blur-xl sm:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300/80">
              Passaggio in preparazione
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Le voci della mostra stanno richiamando il prossimo varco.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              La sala ha concluso tutto cio che doveva offrirti. Ora il passaggio prosegue nella Grotta delle Ombre.
            </p>
          </div>
        </section>
      )
    }

    return (
      <ChallengeCompleted
        category={category}
        passedRoom={passedRoom}
        sessionCorrectCount={sessionCorrectCount}
        sessionWrongCount={sessionWrongCount}
        unlockedCategoryIds={passedRoom ? immediateUnlockTargets : []}
        totalChallenges={totalChallenges}
      />
    )
  }

  if (!currentChallenge) {
    return (
      <section className="rounded-[2rem] border border-slate-800 bg-slate-950/60 p-8 shadow-[0_0_80px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300/80">
          Archivio vuoto
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Nessuna prova disponibile
        </h2>
      </section>
    )
  }

  const controlsDisabled =
    isSubmitting ||
    hasFeedback ||
    isCurrentChallengeResolved ||
    currentChallengeLocked ||
    archivedRoomReadOnly
  const credits = getCredits()
  const attemptsRemaining = getAttemptsRemaining(playerState)
  const livesRemaining = getLivesRemaining(playerState)
  const activeZoneIds = Object.entries(zoneChallengeMap).filter(([zoneId, ids]) =>
    (!archivedRoomReadOnly && !newSubgamesLocked) ||
    ids.some((id) => challengeResults[id]) || (zoneSubgameMap[zoneId] ?? []).some((game) => resumableGroups.has(game.scoreGroupId)),
  ).map(([id]) => id)
  const feedbackChallenge =
    category.challenges.find((challenge) => challenge.id === feedback.attemptedChallengeId) ?? currentChallenge
  const feedbackCreditReward = resolveChallengeCreditBaseReward(feedbackChallenge)
  const awardedCredits = hasFeedback
    ? resolveChallengeCreditReward(feedbackChallenge, feedback)
    : 0
  const errorImageSources = category.fear?.spiderImageSrc || category.fear?.flyingInsectImageSrcs?.length ? [] : category.wrongAnswerImageSrcs ?? []
  const errorVisualIndex = sessionWrongCount > 0 && errorImageSources.length > 0
    ? (sessionWrongCount - 1) % errorImageSources.length
    : 0
  const roomInteractionsDisabled = isSubmitting || hasFeedback || challengeMapLocked || shouldShowSubgameIntro
  const canUseHint = !archivedRoomReadOnly && !isCurrentChallengeResolved && !roomInteractionsDisabled
  const hasInfo = Boolean(currentChallenge.infoText || currentChallenge.prompt)
  const infoDisabled = roomInteractionsDisabled || !hasInfo
  const infoDisabledReason = !hasInfo
    ? 'Nessuna informazione disponibile per questa prova.'
    : archivedRoomReadOnly
      ? 'Sala completata: consultazione soltanto.'
    : newSubgamesLocked && !canContinueCurrentSubgame
      ? 'Hai finito i tentativi disponibili per nuovi sottogiochi oggi.'
      : ''
  const hasHint = Boolean(currentChallenge.hint)
  const canAffordHint = credits >= (currentChallenge.hintCost ?? 0)
  const hintRound = isArtRoom && ['am-cultura', 'am-miti-dipinti'].includes(currentChallenge.id)
    ? currentChallenge.rounds[draftAnswer.roundCursor ?? 0] : null
  const canRevealRoundHint = (hintRound?.art?.hint || hintRound?.art?.hintAssets?.length)
    && !draftAnswer.lockedRounds?.[hintRound.id] && !isCurrentChallengeResolved && !shouldShowSubgameIntro
    && !(challengeState.progressiveClueVisibleCounts?.[hintRound.id] > 1)
  const hintDisabled =
    !canUseHint ||
    !hasHint ||
    (!isHintVisible && !canAffordHint)
  const hintDisabledReason = !hasHint
    ? 'Nessun indizio disponibile per questa prova.'
    : archivedRoomReadOnly
      ? 'Sala completata: gli indizi non sono più acquistabili.'
    : newSubgamesLocked && !canContinueCurrentSubgame
      ? 'Hai finito i tentativi disponibili per nuovi sottogiochi oggi.'
      : !isHintVisible && !canAffordHint
          ? 'Crediti insufficienti per usare l\'indizio.'
          : ''
  const mapDisabled = isSubmitting || hasFeedback || !activeZoneIds.length
  const mapDisabledReason = newSubgamesLocked
    ? 'Puoi concludere il sottogioco in corso, ma non iniziarne altri oggi.'
    : ''
  const challengeInfoText = currentChallenge.infoText || currentChallenge.prompt || ''
  const canPurchaseHint =
    canUseHint &&
    hasHint &&
    !isHintVisible &&
    canAffordHint
  const isHintModalOpen = hintModalChallengeId === currentChallengeId && !hasFeedback
  const isInfoModalOpen = infoModalChallengeId === currentChallengeId && !hasFeedback
  const isRoomMapOpen = isRoomMapVisible && !hasFeedback
  const limitBanner = newSubgamesLocked ? (
    <div className="rounded-[1.4rem] border border-amber-300/25 bg-amber-300/10 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-100/80">
        Limite raggiunto
      </p>
      <p className="mt-2 text-sm leading-6 text-amber-50/90">
        {canContinueCurrentSubgame
          ? 'Puoi concludere il sottogioco in corso, ma non iniziarne altri oggi.'
          : 'Non hai piu tentativi o vite disponibili per oggi.'}
      </p>
    </div>
  ) : null
  const canContinueRoomEnding = canShowArtRoomResult || shouldShowRoomVictoryModal ||
    (isComplete && roomTransition && !roomTransitionTargetUnlocked && !pendingBridge?.bridgeCompletedAt)
  const roomEndAction = reviewingRoomEnd && canContinueRoomEnding ? (
    <button type="button" onClick={() => onReviewRoomEnd(false)} className="mt-3 rounded-full border border-amber-200/40 px-4 py-2 text-sm text-amber-100">
      {canShowArtRoomResult ? 'Rivedi premi e risultati' : 'Continua dalla fine della sala'}
    </button>
  ) : null
  const archivedBanner = archivedRoomReadOnly ? (
    <div className="rounded-[1.4rem] border border-cyan-300/25 bg-cyan-400/10 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-100/80">
        {isArtRoom && !(artRoomResult?.artifactWon ?? passedRoom) ? 'Soglia della sala non raggiunta' : 'Sala completata'}
      </p>
      {isArtRoom ? (
        <p className="mt-2 text-sm leading-6 text-cyan-50/90">
          Hai superato {artRoomResult?.passed ?? displaySessionCorrectCount} su {artRoomResult?.total ?? artGroupCount} prove.
          Per superare la sala ne servono {artRoomResult?.required ?? artPassingCount}.
        </p>
      ) : null}
      <p className="mt-2 text-sm leading-6 text-cyan-50/90">
        Questa stanza è ora in sola consultazione. Puoi visitarla, ma le risposte non sono più modificabili.
      </p>
      {roomEndAction}
    </div>
  ) : null

  function selectFromMap(challengeIds) {
    const availableIds = challengeIds.filter((id) => {
      if (challengeResults[id]) return true
      if (archivedRoomReadOnly) return false
      if (!newSubgamesLocked) return true
      const challenge = category.challenges.find((entry) => entry.id === id)
      return resumableGroups.has(getCategoryChallengeSubgameId(category, challenge))
    })
    const targetId = availableIds.find((id) => !challengeResults[id]) ?? availableIds[0]
    if (!targetId) return
    clearResultComment()
    setInfoModalChallengeId('')
    setHintModalChallengeId('')
    selectChallenge(targetId, { openResolvedFeedback: false })
    setIsRoomMapVisible(false)
  }

  const shouldShowDefaultFloatingPanel =
    activePanel?.eventType === 'onHesitation' || activePanel?.eventType === 'onHintUsed'
  const isHesitationPanelVisible = activePanel?.eventType === 'onHesitation'
  const zoneNavigatorSide = (
    <ZoneChallengeNavigator
      challenges={currentSubgameChallenges}
      currentChallengeId={currentChallengeId}
      label="Prove del sottogioco"
      onSelect={(challengeId) => {
        setHintModalChallengeId('')
        setInfoModalChallengeId('')
        clearResultComment()
        dismissFeedback()
        selectChallenge(challengeId)
      }}
      challengeResults={challengeResults}
      vertical
    />
  )
  const subgameNavigator = (
    <SubgameNavigator
      compactDesktop={isArtRoom}
      currentSubgameId={currentSubgameId}
      lockedSubgameIds={
        currentZoneSubgames.filter((game) =>
          (archivedRoomReadOnly || (newSubgamesLocked && !resumableGroups.has(game.scoreGroupId))) &&
          !game.challengeIds.some((id) => challengeResults[id]),
        ).map((game) => game.id)
      }
      onSelect={(id) => selectFromMap(currentZoneSubgames.find((game) => game.id === id)?.challengeIds ?? [])}
      resolvedChallengeIds={resolvedChallengeIds}
      subgames={currentZoneSubgames}
    />
  )

  return (
    <>
      {isImmersiveRoom ? (
        <>
          <RoomPlayLayout
            attemptsRemaining={attemptsRemaining}
            banner={limitBanner || archivedBanner ? <div className="space-y-3">{limitBanner}{archivedBanner}</div> : null}
            category={category}
            compactDesktop={isArtRoom}
            credits={credits}
            infoDisabled={infoDisabled}
            infoDisabledReason={infoDisabledReason}
            roundHint={canRevealRoundHint ? (
              <button type="button" className="gallery-hint" disabled={controlsDisabled || credits < currentChallenge.artHintCost}
                onClick={() => {
                  if (!buyArtHint(currentChallenge.artHintCost, 'Acquisto indizio')) return
                  updateChallengeState({ progressiveClueVisibleCounts: {
                    ...challengeState.progressiveClueVisibleCounts, [hintRound.id]: 2,
                  } })
                }}>
                {credits < currentChallenge.artHintCost ? 'Crediti insufficienti' : 'Acquista un indizio'} · {currentChallenge.artHintCost} 🪙
              </button>
            ) : null}
            hideHint={isArtRoom && !hasHint}
            hintDisabled={hintDisabled}
            hintDisabledReason={hintDisabledReason}
            isFearActive={isFearActive}
            livesRemaining={livesRemaining}
            mapDisabled={mapDisabled}
            mapDisabledReason={mapDisabledReason}
            onHintClick={openHintModal}
            onInfoClick={openInfoModal}
            onMapClick={() => setIsRoomMapVisible(true)}
            progressLabel={displayProgressLabel}
            sessionCorrectCount={displaySessionCorrectCount}
            sessionWrongCount={displaySessionWrongCount}
          >
            <div className={`space-y-4 ${isArtRoom ? 'lg:space-y-3' : ''}`}>
              {subgameNavigator}

              {/* Achille brief panel for onHintUsed (above quiz card) */}
              {activePanel?.eventType === 'onHintUsed' ? (
                <CharacterPanel
                  autoDismissMs={0}
                  character={activePanel.character}
                  message={activePanel.text}
                  mirror={false}
                  onDismiss={dismissPanel}
                  visible={!!activePanel}
                />
              ) : null}

              {/* Quiz card + optional Sal hesitation side panel */}
              <div className={[
                'relative',
                isHesitationPanelVisible ? 'lg:pb-36' : '',
              ].join(' ')}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div
                    className="relative w-full lg:min-w-0 lg:flex-1"
                    ref={challengeMediaRef}
                  >
                    {currentChallengeLocked ? <DailyLimitOverlay /> : null}
                    <div className={isArtRoom ? "art-stage" : `overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 px-4 py-5 shadow-[0_0_60px_rgba(15,23,42,0.2)] backdrop-blur-xl sm:px-5 sm:py-6`}>
                      {!isArtRoom && <div className="mb-4">
                        <span className="inline-flex items-center rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber-100">
                          {challengeTypeLabels[currentChallenge.type] ?? currentChallenge.type}
                        </span>
                      </div>}
                      {shouldShowSubgameIntro ? (
                        <MusicChallengeIntro
                          key={currentIntroKey}
                          character={guardian}
                          introText={introText}
                          onComplete={() => markSubgameIntrosSeen(category.id, [legacyIntroKey, currentIntroKey].filter(Boolean))}
                        />
                      ) : (
                        <ChallengeRenderer
                          challenge={currentChallenge}
                          challengeState={challengeState}
                          credits={credits}
                          disabled={controlsDisabled}
                          isResolved={isCurrentChallengeResolved}
                          savedDraft={draftAnswersByChallengeId[currentChallengeId]}
                          savedFeedback={challengeResults[currentChallengeId]}
                          onReview={() => selectChallenge(currentChallengeId)}
                          draftAnswer={draftAnswer}
                          onAudioPlay={handleAudioPlay}
                          onBuyArtHint={buyArtHint}
                          isMusicEnabled={isMusicEnabled}
                          onBuyTime={(seconds, cost) => spendCredits(cost, { kind: 'extra_time', label: `Tempo aggiuntivo: ${seconds} secondi`, categoryId: category.id, challengeId: currentChallengeId })}
                          onChallengeStateChange={updateChallengeState}
                          onDraftAnswerChange={updateDraftAnswer}
                          roundFeedback={{ hidden: hasFeedback, characterComment: resultComment, spiderImageSrc: isFearActive ? category.fear?.spiderImageSrc : null, flyingInsectImageSrcs: isFearActive ? category.fear?.flyingInsectImageSrcs : null, fearEffectKey }}
                          onRoundFeedback={(isCorrect) => {
                            dismissPanel()
                            showComment(isCorrect ? 'onCorrect' : 'onWrong')
                            if (!isCorrect) triggerWrongAnswerEffect()
                          }}
                          onRoundFeedbackClose={() => { stopWrongAnswerEffect(); clearResultComment() }}
                          onSubmit={handleSubmit}
                          showHeader={false}
                        />
                      )}
                    </div>
                  </div>

                  {currentSubgameChallenges.length > 1 ? (
                    <div className="w-full lg:w-24 lg:shrink-0">
                      {zoneNavigatorSide}
                    </div>
                  ) : null}
                </div>

                {isHesitationPanelVisible ? (
                  <>
                    <div className="mt-4 lg:hidden">
                      <CharacterPanel
                        autoDismissMs={0}
                        character={activePanel.character}
                        message={activePanel.text}
                        mirror
                        onDismiss={dismissPanel}
                        visible={!!activePanel}
                      />
                    </div>

                    <div className="pointer-events-none absolute bottom-0 left-0 hidden w-72 lg:block">
                      <div className="pointer-events-auto">
                        <CharacterPanel
                          autoDismissMs={0}
                          character={activePanel.character}
                          message={activePanel.text}
                          mirror
                          onDismiss={dismissPanel}
                          visible={!!activePanel}
                        />
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </RoomPlayLayout>

          <RoomMapModal
            activeZoneIds={activeZoneIds}
            category={category}
            currentChallengeId={currentChallengeId}
            currentZoneId={currentZoneId}
            interactionDisabled={mapDisabled}
            prizeProgress={artRoomResult?.prizes}
            isOpen={isRoomMapOpen}
            onClose={() => setIsRoomMapVisible(false)}
            onSelectZone={(id) => selectFromMap(zoneChallengeMap[id] ?? [])}
            resolvedChallengeIds={resolvedChallengeIds}
          />

          <ResultModal
            focusSolution={isArtRoom}
            visualSolution={hasFeedback && feedbackChallenge?.artGame === 'weaving'
              ? <TelaSolution key={feedbackMode} challenge={feedbackChallenge} passed={feedback.isCorrect}
                  fresh={feedbackMode === 'fresh'} isMusicEnabled={isMusicEnabled}
                  submittedOrder={draftAnswersByChallengeId[feedbackChallenge.id]?.orderedItemIds} />
              : hasFeedback && feedbackChallenge?.artGame === 'labels' && feedback.maxScore === 10
                ? <ArtLabelsSolution challenge={feedbackChallenge} /> : null}
            spiderImageSrc={isFearActive ? category.fear?.spiderImageSrc : null}
            flyingInsectImageSrcs={isFearActive ? category.fear?.flyingInsectImageSrcs : null}
            fearEffectKey={fearEffectKey}
            awardedCredits={awardedCredits}
            characterComment={feedbackMode === 'fresh' ? resultComment : null}
            creditReward={feedbackCreditReward}
            errorImageSrc={
              errorImageSources.length > 0 && hasFeedback && feedbackMode === 'fresh' && !feedback.isCorrect
                ? (errorImageSources[errorVisualIndex] ?? null)
                : null
            }
            errorOpacity={
              errorImageSources.length > 0 && hasFeedback && feedbackMode === 'fresh' && !feedback.isCorrect
                ? (ERROR_OPACITIES[errorVisualIndex % ERROR_OPACITIES.length] ?? 0.38)
                : 0
            }
            feedback={hasFeedback ? feedback : null}
            isOpen={hasFeedback}
            mode={feedbackMode}
            rewardNotice={feedbackMode === 'fresh' && newArtAwards ? <ArtPrizeReveal awards={newArtAwards} isMusicEnabled={isMusicEnabled} /> : null}
            onClose={() => {
              if (feedbackMode === 'fresh' && (allChallengesResolved || (isMusicRoom && sessionCorrectCount >= 8 && !victoryModalAlreadySeen))) {
                onReviewRoomEnd(true)
              }
              stopWrongAnswerEffect()
              setNewArtAwards(null)
              setIsRoomMapVisible(false)
              setHintModalChallengeId('')
              setInfoModalChallengeId('')
              clearResultComment()
              dismissFeedback()
            }}
            onContinue={() => handleContinue()}
          >
            {hasFeedback && currentChallenge?.simultaneousRounds && !currentChallenge.artGame && currentChallenge.rounds?.length ? <div className="mt-4">
              <ChallengeAssetGallery assets={currentChallenge.rounds.flatMap((round) => round.solutionAssets ?? [])} />
            </div> : null}
          </ResultModal>
        </>
      ) : (
        <ChallengeLayout
          category={category}
          credits={credits}
          attemptsRemaining={attemptsRemaining}
          livesRemaining={livesRemaining}
          progressLabel={progressLabel}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                className="inline-flex items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-400/18"
                onClick={() => setIsRoomMapVisible((visible) => !visible)}
                type="button"
              >
                {isRoomMapOpen ? 'Nascondi mappa quiz' : 'Mostra mappa quiz'}
              </button>
            </div>

            {isRoomMapOpen ? (
              <div>
                <ChallengeSelectorGrid
                  category={category}
                  currentChallengeId={currentChallengeId}
                  interactionDisabled={challengeMapLocked}
                  onSelect={selectChallenge}
                  resolvedChallengeIds={resolvedChallengeIds}
                />
              </div>
            ) : null}

            {archivedBanner}

            <ChallengeProgress
              challengeNumber={challengeNumber}
              completedChallenges={resolvedChallengeCount}
              sessionCorrectCount={displaySessionCorrectCount}
              sessionWrongCount={displaySessionWrongCount}
              totalChallenges={totalChallenges}
              title={currentChallenge.title}
              type={currentChallenge.type}
            />

            <div className="relative space-y-4 rounded-[1.75rem] border border-slate-800 bg-slate-950/55 p-5 sm:p-6" ref={challengeMediaRef}>
              {currentChallengeLocked ? <DailyLimitOverlay /> : null}
              <ChallengeRenderer
                challenge={currentChallenge}
                challengeState={challengeState}
                credits={credits}
                disabled={controlsDisabled}
                isResolved={isCurrentChallengeResolved}
                savedDraft={draftAnswersByChallengeId[currentChallengeId]}
                savedFeedback={challengeResults[currentChallengeId]}
                onReview={() => selectChallenge(currentChallengeId)}
                draftAnswer={draftAnswer}
                onAudioPlay={handleAudioPlay}
                onBuyTime={(seconds, cost) => spendCredits(cost, { kind: 'extra_time', label: `Tempo aggiuntivo: ${seconds} secondi`, categoryId: category.id, challengeId: currentChallengeId })}
                onBuyArtHint={buyArtHint}
                isMusicEnabled={isMusicEnabled}
                onChallengeStateChange={updateChallengeState}
                onDraftAnswerChange={updateDraftAnswer}
                onSubmit={handleSubmit}
              />

              <ChallengeHintPanel
                hint={currentChallenge.hint}
                hintDisabled={hintDisabled}
                hintDisabledReason={hintDisabledReason}
                hintCost={currentChallenge.hintCost}
                infoDisabled={infoDisabled}
                infoDisabledReason={infoDisabledReason}
                isVisible={isHintVisible}
                onHintClick={openHintModal}
                onInfoClick={openInfoModal}
              />

              {hasFeedback ? (
                <ChallengeFeedback
                  awardedCredits={awardedCredits}
                  creditReward={resolveChallengeCreditBaseReward(currentChallenge)}
                  feedback={feedback}
                  onContinue={goToNextChallenge}
                />
              ) : null}

              {shouldShowDefaultFloatingPanel ? (
                <CharacterPanel
                  autoDismissMs={0}
                  character={activePanel.character}
                  message={activePanel.text}
                  mirror={activePanel.eventType === 'onHesitation'}
                  onDismiss={dismissPanel}
                  visible={!!activePanel}
                />
              ) : null}
            </div>
          </div>
        </ChallengeLayout>
      )}

      <ChallengeInfoModal
        description={challengeInfoText}
        isOpen={isInfoModalOpen}
        onClose={() => setInfoModalChallengeId('')}
        title={currentChallenge.title || 'Dettagli prova'}
      />

      <HintModal
        canPurchaseHint={canPurchaseHint}
        credits={credits}
        disabledReason={hintDisabledReason}
        hint={currentChallenge.hint}
        hintCost={currentChallenge.hintCost}
        isHintVisible={isHintVisible}
        isOpen={isHintModalOpen}
        onClose={() => setHintModalChallengeId('')}
        onReveal={handleHintReveal}
      />


    </>
  )
}

function PlayPage() {
  const { categoryId } = useParams()
  const [searchParams] = useSearchParams()
  const { loadRoomArchive, playerState } = usePlayerState()
  const [contentLoad, setContentLoad] = useState(null)
  const [contentRetry, setContentRetry] = useState(0)
  useEffect(() => {
    let cancelled = false
    appGetChallengeContent(categoryId).then((content) => {
      if (!cancelled) setContentLoad({ categoryId, content, contentRetry })
    }).catch((error) => {
      if (!cancelled) setContentLoad({ categoryId, error, contentRetry })
    })
    return () => { cancelled = true }
  }, [categoryId, contentRetry])

  const contentReady = contentLoad?.categoryId === categoryId && contentLoad?.contentRetry === contentRetry
  const overrides = contentReady ? contentLoad.content : null
  const category = useMemo(() => getCategoryWithContent(categoryId, overrides), [categoryId, overrides])
  const preferredChallengeId = searchParams.get('challenge') ?? ''
  const [roomEndReview, setRoomEndReview] = useState(null)
  const [archiveLoadError, setArchiveLoadError] = useState({
    categoryId: '',
    message: '',
  })

  const categoryKey = category?.id ?? ''
  const roomProgress = category ? playerState.roomProgress[category.id] ?? null : null
  const hasActiveSession = category ? playerState.activeSession?.categoryId === category.id : false
  const needsArchiveLoad = Boolean(
    category &&
    !hasActiveSession &&
    roomProgress?.archiveAvailable &&
    !roomProgress?.lastCompletedSession,
  )

  useEffect(() => {
    let isCancelled = false

    if (!categoryKey || !needsArchiveLoad) {
      return () => {
        isCancelled = true
      }
    }

    if (archiveLoadError.categoryId === categoryKey) {
      return () => {
        isCancelled = true
      }
    }

    loadRoomArchive(categoryKey).then((result) => {
      if (isCancelled) {
        return
      }

      if (result.ok) {
        setArchiveLoadError({ categoryId: '', message: '' })
        return
      }

      setArchiveLoadError({
        categoryId: categoryKey,
        message: result.error?.userMessage ?? result.error?.message ?? "Archivio della stanza non disponibile.",
      })
    })

    return () => {
      isCancelled = true
    }
  }, [archiveLoadError.categoryId, categoryKey, loadRoomArchive, needsArchiveLoad])

  if (!category) {
    return <NotFoundState categoryId={categoryId ?? 'sconosciuta'} />
  }

  if (!playerState.unlockedCategoryIds.includes(category.id)) {
    return <Navigate replace to="/shadows" />
  }

  if (playerState.activeSession && !hasActiveSession && !needsArchiveLoad && !roomProgress?.lastCompletedSession) {
    return <Navigate replace to="/shadows" />
  }

  if (needsArchiveLoad) {
    if (archiveLoadError.categoryId === category.id) {
      return (
        <section className="rounded-[2rem] border border-rose-300/20 bg-slate-950/70 p-8 shadow-[0_0_80px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-rose-200/80">
            Archivio non disponibile
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Non riesco a ricaricare questa stanza.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {archiveLoadError.message}
          </p>
          <div className="mt-6">
            <Link
              className="inline-flex items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/12 px-5 py-3 text-sm font-semibold text-cyan-50 transition hover:border-cyan-200/60 hover:bg-cyan-400/20"
              to="/shadows"
            >
              Torna alla mappa
            </Link>
          </div>
        </section>
      )
    }

    return (
      <section className="rounded-[2rem] border border-cyan-300/20 bg-slate-950/70 p-8 shadow-[0_0_80px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-200/80">
          Archivio stanza
        </p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Ricarico la stanza completata...
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
          Sto recuperando il dettaglio delle risposte salvate in archivio.
        </p>
      </section>
    )
  }

  if (!contentReady) return <p role="status" className="p-4 text-slate-200">Caricamento della prova…</p>
  if (contentLoad.error && contentLoad.error.code !== 'PGRST202') {
    return <div role="alert" className="space-y-3 p-4 text-slate-100">
      <p>{contentLoad.error.userMessage ?? 'Impossibile caricare la prova.'}</p>
      <button className="rounded-lg border border-slate-500 px-4 py-2" type="button" onClick={() => setContentRetry((value) => value + 1)}>Riprova</button>
    </div>
  }

  const sessionKey = [category.id, roomProgress?.lastCompletedSession?.completedAt ?? 'live'].join(':')
  const sessionCategory = withArtArchiveCatalog(category, hasActiveSession ? null : roomProgress?.lastCompletedSession)

  return (
    <PlayCategorySession
      key={sessionKey}
      category={sessionCategory}
      preferredChallengeId={preferredChallengeId}
      reviewingRoomEnd={roomEndReview?.categoryId === category.id
        ? roomEndReview.review
        : Boolean(category.id === ART_ROOM_ID && preferredChallengeId && roomProgress?.lastCompletedSession)}
      onReviewRoomEnd={(review) => setRoomEndReview({ categoryId: category.id, review })}
    />
  )
}

export default PlayPage
