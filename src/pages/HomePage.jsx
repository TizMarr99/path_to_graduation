import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import VipIntroVideo from '../components/home/VipIntroVideo.jsx'
import VipLoginScreen from '../components/home/VipLoginScreen.jsx'
import VipNarrative from '../components/home/VipNarrative.jsx'
import { useBackgroundAudio } from '../hooks/useBackgroundAudio'
import { usePlayerState } from '../hooks/usePlayerState'
import { ART_POSTCARDS_PATH } from '../lib/artRoomRewards'

const LOGIN_FADE_DURATION_MS = 700
const VIDEO_FADE_DURATION_MS = 700
const CHARACTER_HOLD_AFTER_TYPEWRITER_MS = 2200
const CHARACTER_CROSSFADE_DURATION_MS = 700
const AMANDA_BOX_EXIT_DURATION_MS = 380

function HomePage() {
  const navigate = useNavigate()
  const returnToPostcards = useLocation().state?.returnTo === ART_POSTCARDS_PATH
  const {
    authError,
    clearAuthFeedback,
    getResumePath,
    hasVipAccess,
    isHydrating,
    isLoggingIn,
    isMusicEnabled,
    login,
    shouldShowHomeIntro,
  } = usePlayerState()
  const timeoutIdsRef = useRef([])
  const [stage, setStage] = useState('login')
  const [narrativeScene, setNarrativeScene] = useState('andrea')
  const [personalCode, setPersonalCode] = useState('')
  const [isLoginLeaving, setIsLoginLeaving] = useState(false)
  const [isVideoLeaving, setIsVideoLeaving] = useState(false)

  useBackgroundAudio({ src: '/audio/bg_intro.mp3', volume: 0.15 }, stage === 'narrative' && isMusicEnabled)

  function scheduleTimeout(callback, delay) {
    const timeoutId = window.setTimeout(() => {
      timeoutIdsRef.current = timeoutIdsRef.current.filter((id) => id !== timeoutId)
      callback()
    }, delay)

    timeoutIdsRef.current.push(timeoutId)
  }

  useEffect(() => {
    return () => {
      timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId))
      timeoutIdsRef.current = []
    }
  }, [])

  function handleCodeChange(nextCode) {
    setPersonalCode(nextCode)
    clearAuthFeedback()
  }

  function startIntroFlow() {
    setIsLoginLeaving(true)

    scheduleTimeout(() => {
      setStage('video')
      setIsLoginLeaving(false)
      setPersonalCode('')
    }, LOGIN_FADE_DURATION_MS)
  }

  async function handleLoginSubmit(event) {
    event.preventDefault()

    if (hasVipAccess && !personalCode.trim()) {
      if (shouldShowHomeIntro()) {
        startIntroFlow()
      } else {
        navigate(returnToPostcards ? ART_POSTCARDS_PATH : getResumePath(), { replace: returnToPostcards })
      }
      return
    }

    const result = await login(personalCode)

    if (!result.ok) {
      return
    }

    if (result.shouldShowHomeIntro) {
      startIntroFlow()
      return
    }

    navigate(returnToPostcards ? ART_POSTCARDS_PATH : result.resumePath, { replace: returnToPostcards })
  }

  function handleVideoEnded() {
    setIsVideoLeaving(true)

    scheduleTimeout(() => {
      setStage('narrative')
      setIsVideoLeaving(false)
      setNarrativeScene('andrea')
    }, VIDEO_FADE_DURATION_MS)
  }

  function handleAndreaTypewriterComplete() {
    if (narrativeScene !== 'andrea') {
      return
    }

    scheduleTimeout(() => setNarrativeScene('andrea-leaving'), CHARACTER_HOLD_AFTER_TYPEWRITER_MS)
    scheduleTimeout(
      () => setNarrativeScene('miranda'),
      CHARACTER_HOLD_AFTER_TYPEWRITER_MS + CHARACTER_CROSSFADE_DURATION_MS,
    )
  }

  function handleMirandaTypewriterComplete() {
    if (narrativeScene !== 'miranda') {
      return
    }

    scheduleTimeout(() => setNarrativeScene('miranda-complete'), AMANDA_BOX_EXIT_DURATION_MS)
  }

  function handleGoToMap() {
    navigate(returnToPostcards ? ART_POSTCARDS_PATH : '/shadows', { replace: returnToPostcards })
  }

  return (
    <div className="min-h-screen bg-black text-amber-50">
      {stage === 'login' ? (
        <VipLoginScreen
          code={personalCode}
          errorMessage={authError}
          hasVipAccess={hasVipAccess}
          isLoading={isHydrating || isLoggingIn}
          isLeaving={isLoginLeaving}
          onCodeChange={handleCodeChange}
          onSubmit={handleLoginSubmit}
        />
      ) : null}

      {stage === 'video' ? (
          <VipIntroVideo isAudioEnabled={isMusicEnabled} isLeaving={isVideoLeaving} onEnded={handleVideoEnded} />
      ) : null}

      {stage === 'narrative' ? (
        <VipNarrative
          narrativeScene={narrativeScene}
          onAndreaTypewriterComplete={handleAndreaTypewriterComplete}
          onDiscoverMap={handleGoToMap}
          onMirandaTypewriterComplete={handleMirandaTypewriterComplete}
        />
      ) : null}
    </div>
  )
}

export default HomePage
