import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { countVisualTimelinePlacements, observationPhase, canSubmitVisualChallenge, reconcileVisualTimelineOrder } from '../src/lib/visualChallengeRules.js'
import { createInitialDraftAnswerForChallenge, createChallengeRuntimeState } from '../src/lib/challengeDraftState.js'

const room = JSON.parse(readFileSync(new URL('../src/data/categories/cura-corpo.json', import.meta.url)))
const game = (id) => room.challenges.find((challenge) => challenge.id === id)
const timeline = game('cc-hitster-style-01')

test('both 1970 permutations score 7; wrong periods and duplicate items do not', () => {
  const order = [...timeline.correctOrder]
  assert.equal(countVisualTimelinePlacements(order, timeline.correctOrder, timeline.items, true), 7)
  ;[order[3], order[4]] = [order[4], order[3]]
  assert.equal(countVisualTimelinePlacements(order, timeline.correctOrder, timeline.items, true), 7)
  assert.equal(countVisualTimelinePlacements(order, timeline.correctOrder, timeline.items, false), 5)
  ;[order[0], order[1]] = [order[1], order[0]]
  assert.equal(countVisualTimelinePlacements(order, timeline.correctOrder, timeline.items, true), 5)
  order[4] = order[3]
  assert.equal(countVisualTimelinePlacements(order, timeline.correctOrder, timeline.items, true), 4)
})

test('legacy timeline order reconciles valid IDs, removes duplicates and appends new looks', () => {
  const order = reconcileVisualTimelineOrder(['power-1980', 'flapper-1920', 'flapper-1920'], timeline.initialOrder)
  assert.equal(order[0], 'flapper-1920')
  assert.equal(order.length, 7)
  assert.deepEqual(new Set(order), new Set(timeline.correctOrder))
})

test('dupe sides, choices and solution captions agree with the fixed round data', () => {
  const challenge = game('cc-dupe-original-01')
  assert.deepEqual(challenge.rounds.map((round) => round.correctChoiceId), ['b', 'b', 'a', 'b', 'a'])
  for (const round of challenge.rounds) {
    assert.deepEqual(round.choices.map((choice) => choice.id), ['a', 'b'])
    assert.deepEqual(round.assets.map((asset) => asset.caption), ['A', 'B'])
    assert.deepEqual(round.solutionAssets.map((asset) => asset.caption.slice(0, 1)), ['A', 'B'])
    const originalIndex = round.correctChoiceId === 'a' ? 0 : 1
    assert.match(round.solutionAssets[originalIndex].caption, /· Originale:/)
    assert.match(round.solutionAssets[1 - originalIndex].caption, /· Dupe:/)
  }
})

test('observation deadlines survive snapshots; submission stays closed before expiry', () => {
  const challenge = { type: 'multi_round_quiz', rounds: [{ id: 'detail', displaySeconds: 8 }] }
  const state = JSON.parse(JSON.stringify(createChallengeRuntimeState({ observationDeadlines: { detail: 9000 } })))
  assert.equal(observationPhase(undefined, 1000), 'unseen')
  assert.equal(canSubmitVisualChallenge(challenge, {}, 1000), false)
  assert.equal(canSubmitVisualChallenge(challenge, state, 8999), false)
  assert.equal(canSubmitVisualChallenge(challenge, state, 9000), true)
  assert.equal(observationPhase(state.observationDeadlines.detail, 10000), 'answering')
  assert.equal(canSubmitVisualChallenge({ ...challenge, contentStatus: 'pending' }, state, 10000), false)
})

test('all connected approved media exist and exclude originals/reserves; stable challenge IDs remain', () => {
  assert.equal(room.challenges.length, 12)
  assert.equal(new Set(room.challenges.map((challenge) => challenge.id)).size, 12)
  assert.equal(room.mapHotspots.length, 5)
  for (const challenge of room.challenges) {
    assert.ok(room.mapHotspots.some((zone) => zone.id === challenge.zoneId))
    if (!['ready'].includes(challenge.contentStatus) && challenge.id !== 'cc-photo-filters-01') continue
    for (const part of challenge.items ?? challenge.rounds ?? []) {
      for (const asset of part.assets ?? []) {
        assert.ok(existsSync(new URL(`../public${asset.src}`, import.meta.url)), asset.src)
        assert.doesNotMatch(asset.src, /originali|riserve/)
      }
    }
  }
})

test('normalized evaluator respects the shared slot, bonuses, outfit 6/7 and dupe 3/5 boundaries', async () => {
  const server = await createServer({ configFile: false, plugins: [react()], server: { middlewareMode: true }, appType: 'custom' })
  try {
    const data = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { evaluateChallenge } = await server.ssrLoadModule('/src/lib/challengeRegistry.js')
    const category = data.getCategoryById('cura-corpo')
    const evaluate = (challenge, draftAnswer) => evaluateChallenge({ challenge, draftAnswer, category, challengeState: createChallengeRuntimeState() })
    const normalizedTimeline = category.challenges.find((item) => item.id === timeline.id)
    const draft = createInitialDraftAnswerForChallenge(normalizedTimeline)
    const slots = [0, 1, 2, 3, 3, 4, 5]
    draft.visualTimelineSlots = Object.fromEntries(normalizedTimeline.correctOrder.map((id, index) => [id, slots[index]]))
    const before = evaluate(normalizedTimeline, draft)
    assert.equal(before.scoreEarned, 7)
    assert.equal(before.bonusCredits, 0)
    draft.visualTimelineStyleAnswers = Object.fromEntries(normalizedTimeline.items.map((item) => [item.id, item.acceptedStyleAnswers[0]]))
    draft.visualTimelineDecadeAnswers = Object.fromEntries(normalizedTimeline.items.map((item) => [item.id, String(item.year)]))
    const after = evaluate(normalizedTimeline, draft)
    assert.equal(after.scoreEarned, before.scoreEarned)
    assert.equal(after.bonusCredits, 14)
    assert.equal(after.isCorrect, before.isCorrect)
    for (const [id, threshold] of [['cc-iconic-outfits-01', 6], ['cc-dupe-original-01', 3]]) {
      const challenge = category.challenges.find((item) => item.id === id)
      for (const count of [threshold - 1, threshold]) {
        const draft = createInitialDraftAnswerForChallenge(challenge)
        const answers = challenge.rounds.map((round, index) => [
          round.id,
          index < count ? (round.mode === 'free_text' ? round.acceptedAnswers[0] : round.correctChoiceId) : 'wrong',
        ])
        if (challenge.simultaneousRounds) {
          draft.multiRoundAnswers = Object.fromEntries(answers)
        } else {
          draft.lockedRounds = Object.fromEntries(answers.map(([roundId, answer]) => [roundId, { answer }]))
        }
        const result = evaluate(challenge, draft)
        assert.equal(result.scoreEarned, count, id)
        assert.equal(result.isCorrect, count === threshold, id)
      }
    }
  } finally {
    await server.close()
  }
})
