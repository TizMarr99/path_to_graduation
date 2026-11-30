import test from 'node:test'
import assert from 'node:assert/strict'
import { applyChallengeContent, editableChallengeFields } from '../src/lib/challengeContent.js'
import { describePlayerAnswers } from '../src/lib/challengeReview.js'

test('content edits follow round IDs and preserve scoring and identifiers', () => {
  const challenge = {
    id: 'game', type: 'multi_round_quiz', minimumCorrectRounds: 2,
    rounds: [
      { id: 'one', prompt: 'First', choices: [{ id: 'a', label: 'Original' }], correctChoiceId: 'a' },
      { id: 'two', prompt: 'Second' },
    ],
  }
  const fields = editableChallengeFields(challenge)
  const option = fields.find((field) => field.value === 'Original')
  const reordered = { ...challenge, rounds: [...challenge.rounds].reverse() }
  const effective = applyChallengeContent(reordered, {
    [option.path]: 'Updated',
    '["minimumCorrectRounds"]': 0,
    '["id"]': 'another-game',
  })
  assert.equal(effective.rounds[1].choices[0].label, 'Updated')
  assert.equal(effective.rounds[1].correctChoiceId, 'a')
  assert.equal(effective.minimumCorrectRounds, 2)
  assert.equal(effective.id, 'game')
  assert.equal(challenge.rounds[0].choices[0].label, 'Original')
})

test('review formats selected options and tolerates older partial drafts', () => {
  const challenge = { rounds: [{ id: 'one', prompt: 'Question', choices: [{ id: 'a', label: 'Option A' }] }] }
  assert.deepEqual(describePlayerAnswers(challenge, undefined), [])
  assert.deepEqual(describePlayerAnswers(challenge, { columnOrders: [], multiRoundAnswers: { one: 'a' } }), [
    { label: 'Risposte ai round', answer: 'Question · Option A' },
  ])
})
