import artRoom from '../data/categories/artRoom.js'
import { ART_ROOM_ID, buildArtRoomOutcome } from './artRoomRewards.js'
import { computeWeightedRoomScore } from './challengeRewards.js'

export function getArtRoomProgress(roomProgress, activeSession) {
  if (activeSession?.categoryId === ART_ROOM_ID) {
    const feedback = new Map(Object.entries(activeSession.challengeResults ?? {}))
    return buildArtRoomOutcome(artRoom, computeWeightedRoomScore(artRoom, feedback))
  }

  return roomProgress?.[ART_ROOM_ID]?.lastOutcomeSummary?.artRoomRewards
    ?? roomProgress?.[ART_ROOM_ID]?.lastCompletedSession?.outcomeSummary?.artRoomRewards
    ?? null
}

export function hasSavedArtRoomArtifact(progress) {
  return getArtRoomProgress(progress?.room_progress, progress?.active_session)?.artifactWon === true
}
