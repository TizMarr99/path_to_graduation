import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('la sala provvisoria conserva gruppi distinti e soglia otto su dodici', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { computeWeightedRoomScore } = await server.ssrLoadModule('/src/lib/challengeRewards.js')
    const room = getCategoryById('arte-mito-letteratura')
    assert.equal(room.mapHotspots.length, 5)
    assert.equal(room.challenges.length, 12)
    assert.equal(new Set(room.challenges.map((challenge) => challenge.id)).size, 12)
    assert.ok(room.challenges.every((challenge) => challenge.id.endsWith('-provvisorio') && challenge.creditReward === 0))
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
