import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

test('Tela: scena corrente e telaio aperto su mappa vuota persistono nella bozza', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })

  try {
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const { normalizeSnapshot, buildProgressPayload } = await server.ssrLoadModule('/src/lib/playerStateSnapshot.js')
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const challenge = getCategoryById('arte-mito-letteratura').challenges.find(({ id }) => id === 'am-tela-ritorno')
    const { getArtRoomGameMusic } = await server.ssrLoadModule('/src/lib/artRoomSoundtrack.js')
    const draft = createInitialDraftAnswerForChallenge(challenge)
    assert.equal(draft.telaMapOpen, null)
    assert.equal(draft.telaSceneId, '')

    const playerState = {
      roomProgress: {},
      activeSession: {
        categoryId: 'arte-mito-letteratura',
        currentChallengeId: challenge.id,
        draftAnswer: draft,
        draftAnswersByChallengeId: { [challenge.id]: {
          ...draft,
          telaSceneId: 'sirene',
          telaMapOpen: true,
        } },
      },
    }
    const payload = buildProgressPayload(playerState)
    const resumed = normalizeSnapshot({ progress: payload }).playerState.activeSession
    assert.equal(resumed.draftAnswersByChallengeId[challenge.id].telaSceneId, 'sirene')
    const restored = resumed.draftAnswersByChallengeId[challenge.id]
    assert.equal(restored.telaMapOpen, true)
    assert.deepEqual(restored.orderedItemIds, Array(6).fill(''))
    assert.match(getArtRoomGameMusic(challenge, restored).src, /tela-notte/)
    assert.match(getArtRoomGameMusic(challenge, { ...restored, telaMapOpen: false }).src, /tela-alba/)

    // Older snapshots omit these fields; the draft initializer supplies safe defaults.
    const legacy = { ...draft }
    delete legacy.telaSceneId
    delete legacy.telaMapOpen
    assert.equal({ ...createInitialDraftAnswerForChallenge(challenge), ...legacy }.telaMapOpen, null)
  } finally {
    await server.close()
  }
})
