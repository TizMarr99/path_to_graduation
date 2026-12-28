import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBackgroundAudio } from '../hooks/useBackgroundAudio'
import { usePlayerState } from '../hooks/usePlayerState'
import { ART_ROOM_ARTIFACT, ART_ROOM_ID } from '../lib/artRoomRewards'
import { getCategoryById } from '../lib/challengeData'
import { computeWeightedRoomScore } from '../lib/challengeRewards'
import { getAttemptsRemaining, getLivesRemaining } from '../lib/playerStateSnapshot'
import { getIncomingRoomTransition } from '../lib/roomTransitions'

const shadowSlots = [
  { id: 'musica',              categoryId: 'musica',                label: 'Sala delle Frequenze', x: '8%',    y: '25%', w: '14%', h: '55%', accent: 'amber' },
  { id: 'serie-film',          categoryId: 'serie-film',            label: 'Sala delle Serie TV & Film', x: '24%', y: '18%', w: '14%', h: '55%', accent: 'cyan' },
  { id: 'cura-corpo',          categoryId: 'cura-corpo',            label: 'Sala del Corpo, della Moda e della Fotografia', x: '43%', y: '15%', w: '14%', h: '62%', accent: 'amber' },
  { id: 'arte-mito',           categoryId: 'arte-mito-letteratura', label: 'Arte, Mitologia e Letteratura', x: '62%', y: '18%', w: '14%', h: '60%', accent: 'amber' },
  { id: 'crittografia-logica', categoryId: 'crittografia-logica',   label: 'Crittografia / Logica', x: '78%',  y: '25%', w: '14%', h: '55%', accent: 'amber' },
]

const roomArtifacts = {
  musica: { src: '/images/rooms/music-artifact-no-bg.png', label: 'Accordatore di Ombre' },
  'serie-film': { src: '/images/rooms/serie-film-artifact.png', label: 'Proiettore di Ombre' },
  'cura-corpo': { src: '/images/rooms/corpo-moda-fotografia-artifact.png', label: 'Specchio Prismatico' },
  [ART_ROOM_ID]: ART_ROOM_ARTIFACT,
}

const slotThemes = {
  amber: {
    border: 'rgba(212,175,55,0.55)',
    borderStrong: 'rgba(212,175,55,0.75)',
    glow: 'rgba(212,175,55,0.55)',
    glowStrong: 'rgba(212,175,55,0.75)',
    label: '#fde68a',
    labelSoft: 'rgba(253,230,138,0.85)',
    muted: 'rgba(253,230,138,0.6)',
    revealOverlay: 'rgba(255,255,255,0.07)',
    lockedOverlay: 'rgba(2,6,23,0.26)',
  },
  cyan: {
    border: 'rgba(103,232,249,0.5)',
    borderStrong: 'rgba(103,232,249,0.7)',
    glow: 'rgba(103,232,249,0.42)',
    glowStrong: 'rgba(103,232,249,0.62)',
    label: '#67e8f9',
    labelSoft: 'rgba(224,242,254,0.88)',
    muted: 'rgba(186,230,253,0.7)',
    revealOverlay: 'rgba(103,232,249,0.12)',
    lockedOverlay: 'rgba(2,6,23,0.34)',
  },
}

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

function getCategoryChallengeSubgameId(category, challenge) {
  return resolveWeightedScoreGroupConfig(category, challenge)?.id ?? (challenge?.quizSubType || challenge?.type || '')
}

function resolveSubgameOutcomeCounts(category, challengeResults) {
  const challenges = category?.challenges ?? []

  if (!challenges.length || !challengeResults || typeof challengeResults !== 'object') {
    return null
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

  Object.values(subgameChallengeIds).forEach((challengeIds) => {
    const feedbackList = challengeIds
      .map((challengeId) => challengeResults[challengeId] ?? null)
      .filter(Boolean)

    if (feedbackList.length !== challengeIds.length) {
      return
    }

    completedSubgames += 1

    if (feedbackList.every((feedback) => feedback.isCorrect)) {
      passedSubgames += 1
      return
    }

    failedSubgames += 1
  })

  return {
    completedSubgames,
    failedSubgames,
    passedSubgames,
    totalSubgames: Object.keys(subgameChallengeIds).length,
  }
}

function resolvePortalScoreLabel(progress, activeSession = null, category = null) {
  const hasStoredProgress = hasStoredRoomCompletion(progress)

  if (!activeSession && !hasStoredProgress) {
    return null
  }

  const scoreSource = activeSession
    ? {
        correctCount: activeSession.sessionCorrectCount ?? 0,
        challengeResults: activeSession.challengeResults ?? null,
        wrongCount: activeSession.sessionWrongCount ?? 0,
      }
    : progress?.lastCompletedSession ?? progress?.lastSessionSummary ?? progress?.sessions?.at(-1) ?? null

  if (!scoreSource) {
    return null
  }

  const subgameCounts = resolveSubgameOutcomeCounts(category, scoreSource.challengeResults)

  if (subgameCounts) {
    return `✓ ${subgameCounts.passedSubgames} · ✗ ${subgameCounts.failedSubgames}`
  }

  const correctCount = scoreSource.correctCount ?? scoreSource.sessionCorrectCount ?? 0
  const wrongCount = scoreSource.wrongCount ?? scoreSource.sessionWrongCount ?? 0

  return `✓ ${correctCount} · ✗ ${wrongCount}`
}

function hasStoredRoomCompletion(progress) {
  return Boolean(
    progress?.lastCompletedSession ||
    progress?.archiveAvailable ||
    progress?.lastSessionSummary ||
    (progress?.sessions?.length ?? 0) > 0
  )
}

function resolvePortalOutcome(progress, activeSession = null, category = null) {
  const scoreSource = activeSession
    ? {
        correctCount: activeSession.sessionCorrectCount ?? 0,
        wrongCount: activeSession.sessionWrongCount ?? 0,
        challengeResults: activeSession.challengeResults ?? null,
      }
    : progress?.lastCompletedSession ?? progress?.lastSessionSummary ?? progress?.sessions?.at(-1) ?? null

  if (!scoreSource) {
    return null
  }

  const subgameCounts = resolveSubgameOutcomeCounts(category, scoreSource.challengeResults)

  if (subgameCounts) {
    return {
      correctCount: subgameCounts.passedSubgames,
      wrongCount: subgameCounts.failedSubgames,
      ...subgameCounts,
    }
  }

  return {
    correctCount: scoreSource.correctCount ?? scoreSource.sessionCorrectCount ?? 0,
    wrongCount: scoreSource.wrongCount ?? scoreSource.sessionWrongCount ?? 0,
  }
}

function canResumeSubgame(category, session) {
  if (!category?.weightedScoring || !session) return false

  const currentChallenge = category.challenges.find((challenge) => challenge.id === session.currentChallengeId)
  if (!currentChallenge?.zoneId) return false

  const subgameId = getCategoryChallengeSubgameId(category, currentChallenge)
  const challenges = category.challenges.filter((challenge) =>
    challenge.zoneId === currentChallenge.zoneId &&
    getCategoryChallengeSubgameId(category, challenge) === subgameId,
  )
  const results = session.challengeResults ?? {}
  return challenges.some((challenge) => Object.hasOwn(results, challenge.id)) &&
    challenges.some((challenge) => !Object.hasOwn(results, challenge.id))
}

function resolveDefeatedPortalImage(category, outcome) {
  const categoryImages = category?.wrongAnswerImageSrcs ?? []

  if (!categoryImages.length || !outcome) {
    return null
  }

  const imageIndex = Math.max(0, (outcome.wrongCount ?? 1) - 1) % categoryImages.length
  return categoryImages[imageIndex]
}

function ShadowSlot({
  slot,
  visible,
  unlocked,
  prizeWon,
  completed,
  comingSoon = false,
  defeated,
  defeatedImageSrc = null,
  dailyBlocked,
  purchasePending,
  onEnter,
  onRevealRequest,
  staticBright = false,
  revealCost = null,
  scoreLabel = null,
}) {
  const isClickable = unlocked && !purchasePending
  const isRevealOnly = visible && !unlocked && !comingSoon
  const canReveal = isRevealOnly && typeof onRevealRequest === 'function'
  const isInteractive = (isClickable || canReveal) && !comingSoon
  const theme = slotThemes[slot.accent] ?? slotThemes.amber
  const artifact = roomArtifacts[slot.categoryId]
  const hasPermanentGlow = staticBright || prizeWon

  function handleClick() {
    if (isClickable) {
      onEnter()
      return
    }

    if (canReveal) {
      onRevealRequest(slot.categoryId)
    }
  }

  if (!visible) {
    return (
      <div
        style={{
          position: 'absolute',
          left: slot.x,
          top: slot.y,
          width: slot.w,
          height: slot.h,
          cursor: 'default',
          pointerEvents: 'none',
        }}
      />
    )
  }

  const frameBorder = prizeWon
    ? `2px solid ${theme.borderStrong}`
    : defeated
      ? '1px solid rgba(71, 85, 105, 0.78)'
      : `1px solid ${isRevealOnly ? theme.borderStrong : theme.border}`
  const frameAnimation = hasPermanentGlow || isRevealOnly || defeated || comingSoon
    ? undefined
    : 'shadowGlowPulse 2.8s ease-in-out infinite'
  const frameShadow = hasPermanentGlow
    ? `0 0 24px 6px ${theme.glowStrong}`
    : defeated
      ? '0 0 18px rgba(0, 0, 0, 0.62), 0 0 34px rgba(0, 0, 0, 0.42), inset 0 0 26px rgba(0, 0, 0, 0.68)'
    : comingSoon
      ? '0 0 16px rgba(148, 163, 184, 0.28)'
    : isRevealOnly
      ? `0 0 28px 6px ${theme.glow}`
      : undefined
  const brightOverlayBackground = hasPermanentGlow
    ? theme.revealOverlay
    : defeated
      ? 'linear-gradient(180deg, rgba(2,6,23,0.28), rgba(2,6,23,0.58))'
    : comingSoon
      ? 'linear-gradient(180deg, rgba(2,6,23,0.32), rgba(2,6,23,0.62))'
    : isRevealOnly
      ? theme.lockedOverlay
      : 'rgba(255,255,255,0)'

  return (
    <div
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={slot.label}
      aria-busy={purchasePending || undefined}
      onKeyDown={isInteractive ? (e) => { if (e.key === 'Enter' || e.key === ' ') handleClick() } : undefined}
      onClick={handleClick}
      style={{
        position: 'absolute',
        left: slot.x,
        top: slot.y,
        width: slot.w,
        height: slot.h,
        cursor: isInteractive ? 'pointer' : 'default',
      }}
      className="group"
    >
      {/* Enhanced border for completed rooms */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '6px',
          border: frameBorder,
          animation: frameAnimation,
          boxShadow: frameShadow,
          pointerEvents: 'none',
        }}
      />

      {/* Static/reveal brightness overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '6px',
          background: brightOverlayBackground,
          transition: 'background 0.25s ease',
          pointerEvents: 'none',
        }}
        className={!hasPermanentGlow && isInteractive ? 'group-hover:!bg-white/[0.07]' : undefined}
      />

      {defeated && defeatedImageSrc ? (
        <div
          style={{
            position: 'absolute',
            top: '11%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <img
            src={defeatedImageSrc}
            alt="Eco dell'ombra"
            style={{
              width: 'clamp(40px, 6.4vw, 62px)',
              height: 'clamp(40px, 6.4vw, 62px)',
              objectFit: 'cover',
              borderRadius: '10px',
              border: '1px solid rgba(148, 163, 184, 0.38)',
              opacity: 0.78,
              filter: 'grayscale(0.18) brightness(0.7) drop-shadow(0 0 10px rgba(2,6,23,0.7))',
            }}
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      ) : null}

      {comingSoon ? (
        <div
          style={{
            position: 'absolute',
            top: '12%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 2,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 'clamp(0.62rem, 0.95vw, 0.76rem)',
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid rgba(226, 232, 240, 0.28)',
              background: 'rgba(15, 23, 42, 0.72)',
              color: 'rgba(226, 232, 240, 0.92)',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            Coming Soon
          </div>
        </div>
      ) : null}

      {isRevealOnly && (
        <div
          style={{
            position: 'absolute',
            top: '14%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 2,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 'clamp(1.05rem, 1.9vw, 1.6rem)',
              marginBottom: '8px',
              filter: 'drop-shadow(0 0 10px rgba(103,232,249,0.35))',
            }}
          >
            🔒
          </div>
          {typeof revealCost === 'number' ? (
            <div
              style={{
                display: 'inline-block',
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(103,232,249,0.15)',
                border: '1px solid rgba(103,232,249,0.35)',
                color: '#67e8f9',
                fontSize: 'clamp(0.58rem, 0.82vw, 0.68rem)',
                fontWeight: '600',
              }}
            >
              {revealCost} 🪙
            </div>
          ) : null}
        </div>
      )}

      {/* Artifact icon for completed rooms */}
      {prizeWon && artifact && (
        <div
          style={{
            position: 'absolute',
            top: '8%',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          <img
            src={artifact.src}
            alt={artifact.label}
            style={{
              width: 'clamp(32px, 5vw, 48px)',
              height: 'clamp(32px, 5vw, 48px)',
              objectFit: 'contain',
              borderRadius: '10px',
              filter: slot.categoryId === 'musica'
                ? 'drop-shadow(0 0 12px rgba(212,175,55,0.9))'
                : 'drop-shadow(0 0 12px rgba(103,232,249,0.9))',
              animation: 'artifactFloat 3s ease-in-out infinite',
            }}
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}

      {/* Label badge at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: '8%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <p
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 'clamp(0.6rem, 1vw, 0.75rem)',
            color: defeated ? 'rgba(203, 213, 225, 0.82)' : theme.label,
            textShadow: defeated
              ? '0 0 10px rgba(2,6,23,0.75)'
              : prizeWon
              ? `0 0 14px ${theme.glowStrong}`
              : `0 0 10px ${theme.glow}`,
            lineHeight: 1.3,
            marginBottom: '4px',
            fontWeight: prizeWon ? '600' : '400',
          }}
        >
          {slot.label}
        </p>

        {scoreLabel && (
          <p
            style={{
              fontSize: 'clamp(0.5rem, 0.8vw, 0.62rem)',
              color: defeated ? 'rgba(148, 163, 184, 0.86)' : theme.labelSoft,
              marginBottom: '4px',
              letterSpacing: '0.05em',
            }}
          >
            {scoreLabel}
          </p>
        )}

        {comingSoon ? (
          <p
            style={{
              fontSize: 'clamp(0.55rem, 0.85vw, 0.65rem)',
              color: 'rgba(226, 232, 240, 0.82)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Bloccata
          </p>
        ) : isRevealOnly ? (
          <p
            style={{
              fontSize: 'clamp(0.55rem, 0.85vw, 0.65rem)',
              color: theme.labelSoft,
              letterSpacing: '0.05em',
            }}
          >
            {dailyBlocked ? 'Sblocca oggi · entra domani' : 'Sblocco disponibile'}
          </p>
        ) : purchasePending ? (
          <p className="text-xs text-slate-200">Sblocco in salvataggio…</p>
        ) : completed ? (
          <p
            style={{
              fontSize: 'clamp(0.55rem, 0.85vw, 0.65rem)',
              color: defeated ? 'rgba(148, 163, 184, 0.78)' : theme.labelSoft,
              letterSpacing: '0.05em',
            }}
          >
            👁 Consulta
          </p>
        ) : dailyBlocked ? (
          <p
            style={{
              fontSize: 'clamp(0.55rem, 0.85vw, 0.65rem)',
              color: theme.muted,
            }}
          >
            Accesso sbloccato · limite raggiunto
          </p>
        ) : defeated ? null : (
          <p
            style={{
              fontSize: 'clamp(0.55rem, 0.85vw, 0.65rem)',
              color: theme.labelSoft,
              letterSpacing: '0.05em',
            }}
          >
            ▶ Entra
          </p>
        )}
      </div>

      {/* Prize won badge (sparkle) */}
      {prizeWon && (
        <div
          style={{
            position: 'absolute',
            top: '6%',
            right: '8%',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: 'clamp(0.8rem, 1.2vw, 1rem)',
              animation: 'shadowSparkle 2.4s ease-in-out infinite',
              filter: 'drop-shadow(0 0 6px rgba(253,230,138,0.9))',
            }}
            title="Ombra sconfitta"
          >
            ✦
          </span>
        </div>
      )}
    </div>
  )
}

export default function ShadowHallPage() {
  const {
    buyRoomAccess,
    canAttemptQuiz,
    clearPendingBridge,
    getCredits,
    isMusicEnabled,
    playerState,
  } = usePlayerState()
  const { unlockedCategoryIds, roomProgress } = playerState
  const navigate = useNavigate()
  const dailyBlocked = getAttemptsRemaining(playerState) <= 0 || getLivesRemaining(playerState) <= 0
  const pendingBridge = playerState.transitionState?.pendingBridge ?? null
  const credits = getCredits()
  const [purchaseCategoryId, setPurchaseCategoryId] = useState(null)
  const [blockedRoomLabel, setBlockedRoomLabel] = useState('')
  const purchaseRequestRef = useRef(null)
  const purchaseTargetCategory = getCategoryById(purchaseCategoryId)
  const purchaseSourceTransition = getIncomingRoomTransition(purchaseCategoryId)?.[1] ?? null
  const purchaseRoomCost = purchaseTargetCategory?.buyAccessCost ?? 0
  const hasCreditsForPurchase = credits >= purchaseRoomCost

  useBackgroundAudio({ src: '/audio/shadow-hall-ambient.mp3', volume: 0.28 }, isMusicEnabled)

  useEffect(() => () => {
    purchaseRequestRef.current = null
  }, [])

  const musicProgress = roomProgress['musica']
  const serieFilmProgress = roomProgress['serie-film']
  const activeMusicSession = playerState.activeSession?.categoryId === 'musica'
    ? playerState.activeSession
    : null
  const hasUnlockedMusicByScore =
    (activeMusicSession?.sessionCorrectCount ?? 0) >= 8 ||
    musicProgress?.unlockedByScore === true ||
    musicProgress?.prizeWon === true

  // Count music challenges completed across all sessions
  const musicChallengesCompleted =
    (musicProgress?.totalResolvedChallenges ??
      musicProgress?.sessions?.reduce(
        (total, session) => total + (session.correctCount || 0) + (session.wrongCount || 0),
        0
      )) || 0
  const isMusicRoomFullyCompleted = musicChallengesCompleted >= 12

  // Serie-film card appears when music room is passed (8+ correct) or fully completed
  const hasSeriesFilmReveal = hasUnlockedMusicByScore || isMusicRoomFullyCompleted
  const hasSerieFilmCompletion = hasStoredRoomCompletion(serieFilmProgress)
  const hasCuraCorpoCompletion = hasStoredRoomCompletion(roomProgress['cura-corpo'])
  function isRoomRevealed(categoryId) {
    if (categoryId === 'serie-film') return hasSeriesFilmReveal
    if (categoryId === 'cura-corpo') {
      return hasSerieFilmCompletion || pendingBridge?.targetCategoryId === categoryId
    }
    if (categoryId === 'arte-mito-letteratura') return hasCuraCorpoCompletion
    return false
  }

  const isPurchaseModalOpen = Boolean(
    purchaseTargetCategory &&
    isRoomRevealed(purchaseCategoryId) &&
    !unlockedCategoryIds.includes(purchaseCategoryId),
  )

  useEffect(() => {
    if (
      pendingBridge &&
      !pendingBridge.bridgeCompletedAt &&
      !unlockedCategoryIds.includes(pendingBridge.targetCategoryId)
    ) {
      navigate('/bridge', { replace: true })
    }
  }, [navigate, pendingBridge, unlockedCategoryIds])

  useEffect(() => {
    if (
      pendingBridge?.targetCategoryId &&
      unlockedCategoryIds.includes(pendingBridge.targetCategoryId)
    ) {
      clearPendingBridge(pendingBridge.targetCategoryId)
    }
  }, [clearPendingBridge, pendingBridge, unlockedCategoryIds])

  async function handleRoomPurchase() {
    if (!isPurchaseModalOpen || !hasCreditsForPurchase || purchaseRequestRef.current) return

    const request = buyRoomAccess(purchaseCategoryId, purchaseRoomCost)
    purchaseRequestRef.current = request
    const purchaseSucceeded = await request
    if (purchaseRequestRef.current !== request) return
    purchaseRequestRef.current = null
    setPurchaseCategoryId(null)

    if (!purchaseSucceeded) return
    if (canAttemptQuiz()) {
      navigate(`/play/${purchaseCategoryId}`)
    } else {
      setBlockedRoomLabel(purchaseTargetCategory.title)
    }
  }

  function handleRevealRequest(categoryId) {
    if (purchaseRequestRef.current) return

    if (isRoomRevealed(categoryId) && getCategoryById(categoryId) && !unlockedCategoryIds.includes(categoryId)) {
      setBlockedRoomLabel('')
      setPurchaseCategoryId(categoryId)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        fontFamily: 'Georgia, "Times New Roman", serif',
      }}
    >
      {/* Background image */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/images/shadow-room.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Dark overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.30)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: '22px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 11,
          maxWidth: 'min(40rem, calc(100vw - 112px))',
          padding: '10px 22px',
          borderRadius: '999px',
          border: '1px solid rgba(252,211,77,0.66)',
          background: 'rgba(2,6,23,0.34)',
          boxShadow: '0 0 24px rgba(212,175,55,0.18)',
          backdropFilter: 'blur(10px)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: 'clamp(0.72rem, 1.1vw, 0.82rem)',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: 'rgba(255,248,220,0.92)',
            textShadow: '0 0 12px rgba(0,0,0,0.32)',
            lineHeight: 1.45,
          }}
        >
          Ogni ombra cela una voce. Avvicinati per sentirla.
        </p>
      </div>

      {/* Slot container */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {shadowSlots.map((slot) => {
          const unlocked = unlockedCategoryIds.includes(slot.categoryId)
          const slotProgress = roomProgress[slot.categoryId] ?? null
          const completed = hasStoredRoomCompletion(slotProgress)
          const activeSessionForSlot = playerState.activeSession?.categoryId === slot.categoryId
            ? playerState.activeSession
            : null
          const slotCategory = getCategoryById(slot.categoryId)
          const artRoomPassed = slot.categoryId === ART_ROOM_ID && slotCategory && activeSessionForSlot
            && computeWeightedRoomScore(slotCategory, new Map(Object.entries(activeSessionForSlot.challengeResults ?? {}))).isPassing
          const prizeWon = slotProgress?.prizeWon === true || Boolean(artRoomPassed)
          const slotOutcome = resolvePortalOutcome(slotProgress, activeSessionForSlot, slotCategory)
          const defeated =
            unlocked &&
            !prizeWon &&
            !activeSessionForSlot &&
            Boolean(slotProgress?.buyAccessAvailable || completed)
          const comingSoon = false
          const visible = unlocked || isRoomRevealed(slot.categoryId)
          const staticBright = prizeWon || (slot.categoryId === 'musica' && hasUnlockedMusicByScore)
          const scoreLabel = resolvePortalScoreLabel(slotProgress, activeSessionForSlot, slotCategory)
          const defeatedImageSrc = defeated
            ? resolveDefeatedPortalImage(slotCategory, slotOutcome)
            : null
          const revealCost = !unlocked && !comingSoon ? slotCategory?.buyAccessCost ?? null : null
          const canOpenRevealModal = visible && !unlocked && !comingSoon && Boolean(slotCategory)

          const blockedForSlot = dailyBlocked && !completed && !canResumeSubgame(slotCategory, activeSessionForSlot)
          const purchasePending = playerState._creditMovements?.some(
            (movement) => movement.kind === 'room_access' && movement.category_id === slot.categoryId,
          )

          return (
            <ShadowSlot
              key={slot.id}
              comingSoon={comingSoon}
              completed={completed}
              slot={slot}
              visible={visible}
              unlocked={unlocked}
              prizeWon={prizeWon}
              defeated={defeated}
              defeatedImageSrc={defeatedImageSrc}
              dailyBlocked={blockedForSlot}
              purchasePending={purchasePending}
              onEnter={() => {
                if (purchaseRequestRef.current) return
                if (blockedForSlot && !activeSessionForSlot) {
                  setBlockedRoomLabel(slot.label)
                  return
                }
                navigate(`/play/${slot.categoryId}`)
              }}
              onRevealRequest={canOpenRevealModal ? handleRevealRequest : undefined}
              staticBright={staticBright}
              revealCost={revealCost}
              scoreLabel={scoreLabel}
            />
          )
        })}
      </div>

      {isPurchaseModalOpen ? (
        <div
          onClick={() => setPurchaseCategoryId(null)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 14,
            background: 'rgba(2, 6, 23, 0.58)',
            backdropFilter: 'blur(6px)',
          }}
        />
      ) : null}

      {isPurchaseModalOpen ? (
        <div
          onClick={(event) => event.stopPropagation()}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(720px, calc(100vw - 40px))',
            zIndex: 15,
            borderRadius: '24px',
            border: '1px solid rgba(96, 165, 250, 0.28)',
            background: 'linear-gradient(180deg, rgba(3, 7, 18, 0.86), rgba(15, 23, 42, 0.9))',
            boxShadow: '0 0 32px rgba(37, 99, 235, 0.16)',
            backdropFilter: 'blur(14px)',
            padding: '20px 22px',
          }}
        >
          <p
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(191, 219, 254, 0.82)',
            }}
          >
            {purchaseSourceTransition?.bridgeNarrative?.eyebrow ?? 'Passaggio aperto'}
          </p>
          <h2
            style={{
              marginTop: '10px',
              fontSize: 'clamp(1.2rem, 2.4vw, 1.7rem)',
              color: '#eff6ff',
              fontWeight: '600',
            }}
          >
            {purchaseSourceTransition?.purchasePrompt?.title ?? (purchaseCategoryId === ART_ROOM_ID ? 'La galleria è pronta.' : 'La Soglia di Mezzo e pronta.')}
          </h2>
          <p
            style={{
              marginTop: '12px',
              color: 'rgba(219, 234, 254, 0.82)',
              lineHeight: 1.65,
              fontSize: '0.95rem',
            }}
          >
            {dailyBlocked
              ? purchaseSourceTransition?.purchasePrompt?.blockedDescription
              : purchaseSourceTransition?.purchasePrompt?.description}
          </p>
          <div
            style={{
              marginTop: '16px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
                color: 'rgba(191, 219, 254, 0.92)',
                fontSize: '0.9rem',
              }}
            >
              <span>{purchaseTargetCategory.title}</span>
              <span>Costo: {purchaseTargetCategory.buyAccessCost ?? 0} 🪙</span>
              <span>Crediti disponibili: {credits} 🪙</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setPurchaseCategoryId(null)}
                style={{
                  borderRadius: '999px',
                  border: '1px solid rgba(148, 163, 184, 0.32)',
                  background: 'rgba(15, 23, 42, 0.62)',
                  color: 'rgba(226, 232, 240, 0.92)',
                  padding: '10px 18px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
                type="button"
              >
                Annulla
              </button>
              <button
                disabled={!hasCreditsForPurchase}
                onClick={handleRoomPurchase}
                style={{
                  borderRadius: '999px',
                  border: '1px solid rgba(147, 197, 253, 0.42)',
                  background: !hasCreditsForPurchase
                    ? 'rgba(30, 41, 59, 0.55)'
                    : 'rgba(96, 165, 250, 0.14)',
                  color: !hasCreditsForPurchase
                    ? 'rgba(148, 163, 184, 0.85)'
                    : '#eff6ff',
                  padding: '10px 18px',
                  cursor: !hasCreditsForPurchase ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                }}
                type="button"
              >
                {purchaseSourceTransition?.purchasePrompt?.actionLabel ?? 'Acquista l’accesso'}
              </button>
            </div>
          </div>
          {!hasCreditsForPurchase ? (
            <p role="status" className="mt-3 text-sm text-amber-200">
              Ti mancano {purchaseRoomCost - credits} crediti per sbloccare questa sala.
            </p>
          ) : null}
          {dailyBlocked ? (
            <p
              style={{
                marginTop: '12px',
                color: 'rgba(191, 219, 254, 0.76)',
                fontSize: '0.86rem',
                lineHeight: 1.5,
              }}
            >
              Se acquisti adesso, l’ingresso effettivo restera sospeso fino a domani.
            </p>
          ) : null}
        </div>
      ) : null}

      <div
        className="absolute bottom-6 left-6 z-10 rounded-full border border-amber-300/40 bg-slate-950/85 px-5 py-3 text-sm text-amber-100 shadow-lg"
        role="status"
        aria-live="polite"
      >
        Crediti disponibili: <strong>{credits}</strong> 🪙
      </div>

      <div aria-live="polite" className="pointer-events-none absolute inset-x-4 top-24 z-10 flex justify-center">
        {dailyBlocked && blockedRoomLabel ? (
          <p className="max-w-sm rounded-2xl border border-amber-300/40 bg-slate-950/95 px-4 py-3 text-center text-sm text-amber-100 shadow-lg">
            <strong>{blockedRoomLabel}</strong>
            <br />
            Hai esaurito i tentativi o le vite per oggi. Riprova domani.
          </p>
        ) : null}
      </div>

      {/* Top navigation bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)',
          zIndex: 10,
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'rgba(2,6,23,0.7)',
            border: '1px solid rgba(100,116,139,0.45)',
            borderRadius: '999px',
            padding: '6px 18px',
            fontSize: '0.75rem',
            color: 'rgba(203,213,225,0.9)',
            cursor: 'pointer',
            transition: 'border-color 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(103,232,249,0.5)'
            e.currentTarget.style.color = '#e0f2fe'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(100,116,139,0.45)'
            e.currentTarget.style.color = 'rgba(203,213,225,0.9)'
          }}
        >
          ← Indietro
        </button>
      </div>

      {/* Sparkle keyframe */}
      <style>{`
        @keyframes shadowSparkle {
          0%, 100% { opacity: 1; transform: scale(1) rotate(0deg); }
          33%       { opacity: 0.65; transform: scale(1.25) rotate(20deg); }
          66%       { opacity: 0.9;  transform: scale(0.9) rotate(-10deg); }
        }
        @keyframes shadowGlowPulse {
          0%, 100% { box-shadow: 0 0 8px 2px rgba(212,175,55,0.25); border-color: rgba(212,175,55,0.45); }
          50%      { box-shadow: 0 0 22px 6px rgba(212,175,55,0.55); border-color: rgba(212,175,55,0.85); }
        }
        @keyframes shadowGlowPulseCompleted {
          0%, 100% { box-shadow: 0 0 16px 4px rgba(212,175,55,0.45); border-color: rgba(212,175,55,0.65); }
          50%      { box-shadow: 0 0 32px 8px rgba(212,175,55,0.75); border-color: rgba(212,175,55,0.95); }
        }
        @keyframes artifactFloat {
          0%, 100% { transform: translateX(-50%) translateY(0px); }
          50%      { transform: translateX(-50%) translateY(-8px); }
        }
      `}</style>
    </div>
  )
}
