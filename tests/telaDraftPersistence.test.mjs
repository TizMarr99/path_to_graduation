import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('Tela: scena corrente e telaio aperto su mappa vuota persistono nella bozza', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })

  try {
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const { normalizeSnapshot, buildProgressPayload } = await server.ssrLoadModule('/src/lib/playerStateSnapshot.js')
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { useChallengeSession } = await server.ssrLoadModule('/src/hooks/useChallengeSession.js')
    const room = getCategoryById('arte-mito-letteratura')
    const challenge = room.challenges.find(({ id }) => id === 'am-tela-ritorno')
    const { getArtRoomGameMusic } = await server.ssrLoadModule('/src/lib/artRoomSoundtrack.js')
    const draft = createInitialDraftAnswerForChallenge(challenge)
    assert.equal(draft.telaMapOpen, null)
    assert.equal(draft.telaSceneId, '')
    assert.deepEqual(draft.telaLockedIds, [])
    assert.equal(draft.telaOverview, true)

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
          telaOverview: false,
          telaLockedIds: ['eea', 'morti'],
          telaDusk: true,
          telaRevealed: true,
        } },
      },
    }
    const payload = buildProgressPayload(playerState)
    const resumed = normalizeSnapshot({ progress: payload }).playerState.activeSession
    function restoreDraft(session) {
      let restored
      function Harness() {
        restored = useChallengeSession(room, challenge.id, session).draftAnswer
        return null
      }
      renderToStaticMarkup(createElement(Harness))
      return restored
    }

    const restored = restoreDraft(resumed)
    assert.equal(restored.telaSceneId, 'sirene')
    assert.equal(restored.telaMapOpen, true)
    assert.deepEqual(restored.telaLockedIds, ['eea', 'morti'])
    assert.equal(restored.telaOverview, false)
    assert.equal(restored.telaDusk, true)
    assert.equal(restored.telaRevealed, true)
    assert.deepEqual(restored.orderedItemIds, Array(6).fill(''))
    assert.match(getArtRoomGameMusic(challenge, restored).src, /tela-notte/)
    assert.match(getArtRoomGameMusic(challenge, { ...restored, telaMapOpen: false, telaDusk: false }).src, /tela-alba/)

    const legacy = { ...draft }
    delete legacy.telaSceneId
    delete legacy.telaMapOpen
    delete legacy.telaLockedIds
    delete legacy.telaOverview
    const restoredLegacy = restoreDraft({
      ...resumed,
      draftAnswersByChallengeId: { [challenge.id]: legacy },
    })
    assert.equal(restoredLegacy.telaMapOpen, null)
    assert.equal(restoredLegacy.telaLockedIds, undefined)
    assert.equal(restoredLegacy.telaOverview, undefined)
  } finally {
    await server.close()
  }
})
