import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('la sala provvisoria conserva gruppi distinti e soglia otto su dodici', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { computeWeightedRoomScore } = await server.ssrLoadModule('/src/lib/challengeRewards.js')
    const { evaluateChallenge } = await server.ssrLoadModule('/src/lib/challengeRegistry.js')
    const room = getCategoryById('arte-mito-letteratura')
    assert.equal(room.mapHotspots.length, 5)
    assert.equal(room.challenges.length, 12)
    assert.equal(new Set(room.challenges.map((challenge) => challenge.id)).size, 12)
    assert.ok(room.challenges.every((challenge) => challenge.creditReward === 0))
    const dupe = room.challenges.find((challenge) => challenge.id === 'am-dupe')
    assert.equal(dupe.rounds.length, 4)
    assert.deepEqual(dupe.rounds.map((round) => round.correctChoiceId), ['a', 'b', 'a', 'b'])
    assert.equal(dupe.minimumCorrectRounds, 3)
    for (const [id, count, threshold] of [
      ['am-ritaglio', 4, 3], ['am-dettaglio', 4, 3], ['am-artisti', 6, 4],
      ['am-divinita', 6, 4], ['am-pezzo-mito', 4, 3], ['am-indovina-mito', 4, 3],
      ['am-miti-dipinti', 3, 2], ['am-emoji', 4, 3],
      ['am-cultura', 8, 6],
    ]) {
      const challenge = room.challenges.find((entry) => entry.id === id)
      assert.equal(challenge.rounds.length, count, id)
      assert.equal(challenge.minimumCorrectRounds, threshold, id)
    }
    const museum = room.challenges.find((entry) => entry.id === 'am-musei')
    assert.equal(museum.items.length, 6)
    assert.equal(museum.options.length, 4)
    assert.deepEqual(museum.options.map((option) => museum.items.filter((item) => item.correctOptionId === option.id).length), [3, 0, 2, 1])
    const timeline = room.challenges.find((entry) => entry.id === 'am-timeline')
    assert.equal(timeline.items.length, 6)
    assert.equal(new Set(timeline.items.map((item) => item.year)).size, 6)
    assert.equal(timeline.minimumCorrectPlacements, 4)
    const evaluate = (challenge, draftAnswer) => evaluateChallenge({ challenge, draftAnswer, category: room, challengeState: {} })
    const matching = Object.fromEntries(museum.items.map((item) => [item.id, item.correctOptionId]))
    assert.equal(evaluate(museum, { imageOptionSelections: matching }).scoreEarned, 6)
    assert.equal(evaluate(museum, { imageOptionSelections: matching }).isCorrect, true)
    const fourCorrect = [...timeline.correctOrder]
    ;[fourCorrect[0], fourCorrect[1]] = [fourCorrect[1], fourCorrect[0]]
    assert.equal(evaluate(timeline, { orderedItemIds: fourCorrect }).scoreEarned, 4)
    assert.equal(evaluate(timeline, { orderedItemIds: fourCorrect }).isCorrect, true)
    ;[fourCorrect[2], fourCorrect[3]] = [fourCorrect[3], fourCorrect[2]]
    assert.equal(evaluate(timeline, { orderedItemIds: fourCorrect }).isCorrect, false)
    for (const count of [7, 8, 12]) {
      const feedback = new Map(room.challenges.slice(0, count).map((challenge) => [challenge.id, { isCorrect: true }]))
      assert.equal(computeWeightedRoomScore(room, feedback).isPassing, count >= 8)
    }
    for (const scene of ['sole', 'luna', 'vaso', 'nave']) {
      for (const variant of ['intero', 'dupe', 'ritaglio', 'coperto']) {
        assert.ok(existsSync(`public/arte-mito/prototipo/${scene}-${variant}.svg`))
      }
      assert.match(readFileSync(`public/arte-mito/prototipo/${scene}-ritaglio.svg`, 'utf8'), /viewBox="255 70 90 90"/)
      assert.match(readFileSync(`public/arte-mito/prototipo/${scene}-coperto.svg`, 'utf8'), /x="255" y="70" width="90" height="90"/)
    }
  } finally { await server.close() }
})
