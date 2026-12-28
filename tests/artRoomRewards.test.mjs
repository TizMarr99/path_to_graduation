import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { ART_ROOM_ID, buildArtRoomOutcome, buildArtRoomPrizes } from '../src/lib/artRoomRewards.js'
import { computeWeightedRoomScore } from '../src/lib/challengeRewards.js'
import sendArtRoomPrize from '../api/mail/arte-mito-premi.js'

const rawRoom = JSON.parse(readFileSync(new URL('../src/data/categories/arte-mito-letteratura.json', import.meta.url)))
const latestCatalog = {
  'lo-sguardo': 4, 'la-galleria': 3, 'gli-dei': 2, 'le-storie': 4,
  'la-biblioteca': 2, 'il-viaggio-di-dante': 1, 'gli-enigmi': 2,
}
const latestChallenges = Object.entries(latestCatalog).flatMap(([zoneId, count]) =>
  Array.from({ length: count }, (_, index) => ({ id: `${zoneId}-${index}`, zoneId, type: 'free_text' })),
)
const finalRoom = {
  ...rawRoom,
  challenges: latestChallenges,
  weightedScoring: {
    ...rawRoom.weightedScoring,
    scoreGroups: latestChallenges.map(({ id }) => ({ id, challengeIds: [id], weight: 1 })),
  },
}

test('three equal prizes are scored separately from the global artifact on both catalogs', () => {
  for (const raw of [rawRoom, finalRoom]) {
    const room = { ...raw, subPrizes: buildArtRoomPrizes(raw) }
    const groups = room.weightedScoring.scoreGroups
    const score = (groupIds) => computeWeightedRoomScore(room, new Map(groups.flatMap((group) =>
      group.challengeIds.map((id) => [id, { isCorrect: groupIds.includes(group.id) }]),
    )))

    const common = groups.filter((group) => !room.subPrizes.some(({ condition }) => condition.groupIds.includes(group.id)))
    assert.deepEqual(common.map(({ id }) => id).length, 2)
    const allMinimums = room.subPrizes.flatMap(({ condition }) => condition.groupIds.slice(0, condition.threshold))
    const partial = buildArtRoomOutcome(room, score(allMinimums))
    assert.equal(partial.artifactWon, false)
    assert.deepEqual(partial.prizes.map(({ won }) => won), [true, true, true])
    for (const prize of room.subPrizes) {
      const { groupIds, threshold } = prize.condition
      assert.deepEqual(score(groupIds.slice(0, threshold - 1)).subPrizesWon, [])
      assert.deepEqual(score(groupIds.slice(0, threshold)).subPrizesWon, [prize.id])
    }

    const count = Math.ceil(0.75 * groups.length)
    const result = buildArtRoomOutcome(room, score(groups.slice(0, count).map(({ id }) => id)))
    assert.equal(result.artifactWon, true)
    assert.equal(result.required, count)
    assert.equal(result.passed, count)
    if (raw === finalRoom) assert.deepEqual(result.prizes.map(({ required, total }) => [required, total]), [[5, 7], [4, 6], [2, 3]])
  }
})

test('mail includes earned trips independently of global victory and records one delivery', async (t) => {
  const env = {
    VITE_SUPABASE_URL: 'https://art-prizes-test.invalid',
    SUPABASE_SERVICE_ROLE_KEY: 'synthetic-only',
    RESEND_API_KEY: 'synthetic-only',
    RESEND_FROM_EMAIL: 'mostra@example.invalid',
    TEST_EMAIL: 'test-recipient@example.invalid',
    VITE_BASE_URL: 'https://test-mostra.example.invalid',
  }
  const before = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]))
  Object.assign(process.env, env)
  t.after(() => {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })

  let outcome = { artifactWon: false, prizes: [{ id: 'arte-roma', won: true }, { id: 'letteratura-firenze', won: false }] }
  let sentState = {}
  const sentMessages = []
  let failTracking = true
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const request = new Request(url, options)
    const route = new URL(request.url).pathname
    if (route.endsWith('/app_get_snapshot')) {
      assert.deepEqual(await request.json(), { p_code: 'test-code' })
      return Response.json({
        access_code_id: 'dummy-player',
        progress: { room_progress: { [ART_ROOM_ID]: {
          prizeWon: false, lastOutcomeSummary: { artRoomRewards: outcome },
        } } },
      })
    }
    if (route.endsWith('/player_progress')) return Response.json({ email_state: sentState })
    if (route === '/emails') {
      sentMessages.push({ body: await request.json(), key: request.headers.get('idempotency-key') })
      return Response.json({ id: 'fake-email-id' })
    }
    if (route.endsWith('/record_prize_email')) {
      const { p_player_id, p_key, p_delivery } = await request.json()
      assert.equal(p_player_id, 'dummy-player')
      assert.equal(p_key, 'arte_mito_premi')
      if (failTracking) return Response.json({ code: 'synthetic-save-error' }, { status: 500 })
      sentState[p_key] = p_delivery
      return Response.json(p_delivery)
    }
    throw new Error(`Unexpected mock request to ${route}`)
  })
  t.mock.method(console, 'error', () => {})

  async function send() {
    const response = {
      setHeader() {},
      status(code) { this.code = code; return this },
      json(body) { this.body = body; return this },
    }
    await sendArtRoomPrize({ method: 'POST', body: { accessCode: 'test-code' } }, response)
    return response.code
  }

  assert.equal(await send(), 500)
  failTracking = false
  assert.equal(await send(), 200)
  assert.deepEqual(sentMessages[0], sentMessages[1])
  const [{ body, key }] = sentMessages
  assert.equal(key, 'arte_mito_premi/dummy-player')
  assert.deepEqual(body.to, ['test-recipient@example.invalid'])
  assert.match(body.html, /Roma, a caccia di Caravaggio/)
  assert.doesNotMatch(body.html, /Napoli|Firenze|Medaglione di bronzo/)
  assert.equal(await send(), 409)
  outcome = null
  assert.equal(await send(), 403)
  assert.equal(sentMessages.length, 2)
})
