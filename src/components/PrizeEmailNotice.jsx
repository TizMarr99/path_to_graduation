import { useEffect, useRef, useState } from 'react'
import { usePlayerState } from '../hooks/usePlayerState'
import { ART_ROOM_ID, hasArtRoomEmailAwards } from '../lib/artRoomRewards'
import {
  sendMusicPrizeMail1, sendMusicPrizeMail2,
  sendSerieFilmArtifactMail, sendSerieFilmPrizeMail,
  sendArtRoomPrizeMail,
} from '../lib/emailApi'

function PrizeEmailDelivery({ accessCode, musicWon, seriesWon, artWon, waitingForSave }) {
  const completed = useRef(new Set())
  const inFlight = useRef(false)
  const [attempt, setAttempt] = useState(0)
  const [failedAttempt, setFailedAttempt] = useState(null)

  useEffect(() => {
    if (waitingForSave || inFlight.current || failedAttempt?.attempt === attempt) return
    const eligible = [
      ...(musicWon ? [sendMusicPrizeMail1, sendMusicPrizeMail2] : []),
      ...(seriesWon ? [sendSerieFilmArtifactMail, sendSerieFilmPrizeMail] : []),
      ...(artWon ? [sendArtRoomPrizeMail] : []),
    ].filter((send) => !completed.current.has(send))
    if (!eligible.length) return
    inFlight.current = true

    async function deliver() {
      let message = ''
      for (const send of eligible) {
        try {
          await send(accessCode)
          completed.current.add(send)
        } catch (error) {
          if (error.statusCode === 409) completed.current.add(send)
          else message ||= error.userMessage || 'Impossibile confermare la mail premio.'
        }
      }
      inFlight.current = false
      if (message) setFailedAttempt({ attempt, message })
      else setAttempt((value) => value + 1)
    }
    void deliver()
  }, [accessCode, artWon, attempt, failedAttempt, musicWon, seriesWon, waitingForSave])

  if (failedAttempt?.attempt !== attempt) return null
  return (
    <aside role="status" className="fixed left-3 top-3 z-[125] max-w-sm rounded-xl border border-amber-300/30 bg-slate-950 px-4 py-3 text-sm text-amber-50 shadow-xl">
      <p>{failedAttempt.message}</p>
      <button type="button" className="mt-2 rounded-lg border border-amber-300/40 px-3 py-1" onClick={() => setAttempt((value) => value + 1)}>
        Riprova invio
      </button>
    </aside>
  )
}

export default function PrizeEmailNotice() {
  const { accessCode, isAuthenticated, isHydrating, isSyncing, playerState, syncError } = usePlayerState()
  if (!isAuthenticated || isHydrating) return null
  return (
    <PrizeEmailDelivery
      key={accessCode}
      accessCode={accessCode}
      musicWon={playerState.roomProgress.musica?.prizeWon === true}
      seriesWon={playerState.roomProgress['serie-film']?.prizeWon === true}
      artWon={hasArtRoomEmailAwards(playerState.roomProgress[ART_ROOM_ID]?.lastOutcomeSummary?.artRoomRewards)}
      waitingForSave={isSyncing || Boolean(syncError) || Boolean(playerState._roomArchives?.length)}
    />
  )
}
