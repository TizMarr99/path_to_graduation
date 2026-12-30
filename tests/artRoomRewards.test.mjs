import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { ART_ROOM_ID, buildArtRoomOutcome, buildArtRoomPrizes, getArtRoomAwards, getNewArtRoomAwards } from '../src/lib/artRoomRewards.js'
import { getArtRoomProgress } from '../src/lib/artRoomProgress.js'
import { computeWeightedRoomScore } from '../src/lib/challengeRewards.js'
import sendArtRoomPrize from '../api/mail/arte-mito-premi.js'

const rawRoom = JSON.parse(readFileSync(new URL('../src/data/categories/arte-mito-letteratura.json', import.meta.url)))
const activeSessionWithGroups = (ids) => ({
  categoryId: ART_ROOM_ID,
  challengeResults: Object.fromEntries(rawRoom.weightedScoring.scoreGroups
    .filter(({ id }) => ids.includes(id))
    .flatMap(({ challengeIds }) => challengeIds.map((id) => [id, { isCorrect: true }]))),
})
test('each threshold triggers its own reward once in the active eighteen-game catalog', () => {
  const room = { ...rawRoom, subPrizes: buildArtRoomPrizes(rawRoom) }
  const groups = room.weightedScoring.scoreGroups
  const outcome = (groupIds) => buildArtRoomOutcome(room, computeWeightedRoomScore(room, new Map(
    groups.filter(({ id }) => groupIds.includes(id)).flatMap(({ challengeIds }) =>
      challengeIds.map((id) => [id, { isCorrect: true }]),
    ),
  )))

  assert.equal(groups.length, 18)
  const common = groups.filter((group) => !room.subPrizes.some(({ condition }) => condition.groupIds.includes(group.id)))
  assert.deepEqual(common.map(({ id }) => id), ['am-emoji', 'am-cultura'])
  const allMinimums = room.subPrizes.flatMap(({ condition }) => condition.groupIds.slice(0, condition.threshold))
  const partial = outcome(allMinimums)
  assert.equal(partial.artifactWon, false)
  assert.deepEqual(partial.prizes.map(({ won }) => won), [true, true, true])
  assert.deepEqual(partial.prizes.map(({ required, total }) => [required, total]), [[5, 7], [4, 6], [2, 3]])

  for (const prize of room.subPrizes) {
    const { groupIds, threshold } = prize.condition
    const before = outcome(groupIds.slice(0, threshold - 1))
    const earned = outcome(groupIds.slice(0, threshold))
    const notice = getNewArtRoomAwards(before, earned)
    assert.deepEqual(notice.trips.map(({ id }) => id), [prize.id])
    assert.equal(notice.artifactWon, false)
    assert.equal(getNewArtRoomAwards(earned, earned), null)
  }

  const extraGroups = groups.filter(({ id }) => !allMinimums.includes(id)).map(({ id }) => id)
  const before = outcome([...allMinimums, ...extraGroups.slice(0, 2)])
  const result = outcome([...allMinimums, ...extraGroups.slice(0, 3)])
  assert.equal(before.artifactWon, false)
  assert.equal(result.required, 14)
  assert.deepEqual(getNewArtRoomAwards(before, result), { artifactWon: true, trips: [] })
  assert.equal(getNewArtRoomAwards(result, result), null)
})

test('earned postcards remain readable in active play and from a completed archive', () => {
  const { groupIds, threshold } = buildArtRoomPrizes(rawRoom).find(({ id }) => id === 'mitologia-napoli').condition
  const progress = getArtRoomProgress({}, activeSessionWithGroups(groupIds.slice(0, threshold)))
  assert.deepEqual(getArtRoomAwards(progress).trips.map(({ id }) => id), ['mitologia-napoli'])
  assert.equal(progress.artifactWon, false)
  assert.deepEqual(getArtRoomProgress({ [ART_ROOM_ID]: { lastOutcomeSummary: { artRoomRewards: progress } } }, null), progress)
})

test('mail sends only the artifact after a saved fourteenth win and records one delivery', async (t) => {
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

  const groups = rawRoom.weightedScoring.scoreGroups
  let activeSession = activeSessionWithGroups(groups.slice(0, 13).map(({ id }) => id))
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
        progress: { room_progress: {}, active_session: activeSession },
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

  assert.equal(await send(), 403)
  assert.equal(sentMessages.length, 0)
  activeSession = activeSessionWithGroups(groups.slice(0, 14).map(({ id }) => id))
  assert.equal(await send(), 500)
  failTracking = false
  assert.equal(await send(), 200)
  assert.deepEqual(sentMessages[0], sentMessages[1])
  const [{ body, key }] = sentMessages
  assert.equal(key, 'arte_mito_premi/dummy-player')
  assert.deepEqual(body.to, ['test-recipient@example.invalid'])
  assert.equal(body.subject, 'Il tuo Filo di Arianna')
  assert.match(body.html, /Medaglione di bronzo/)
  assert.match(body.html, /href="https:\/\/test-mostra\.example\.invalid\/mete"/)
  assert.doesNotMatch(body.html, /Roma|Napoli|Firenze/)
  assert.equal(await send(), 409)
  activeSession = null
  assert.equal(await send(), 403)
  assert.equal(sentMessages.length, 2)
})
