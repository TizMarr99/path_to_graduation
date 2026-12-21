import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'

test('la sala provvisoria conserva gruppi distinti e soglia dodici su diciassette', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { computeWeightedRoomScore } = await server.ssrLoadModule('/src/lib/challengeRewards.js')
    const { evaluateChallenge } = await server.ssrLoadModule('/src/lib/challengeRegistry.js')
    const room = getCategoryById('arte-mito-letteratura')
    assert.equal(room.mapHotspots.length, 7)
    assert.equal(room.challenges.length, 18)
    assert.equal(new Set(room.challenges.map((challenge) => challenge.id)).size, 18)
    assert.ok(room.challenges.every((challenge) => challenge.creditReward === 0))
    const dupe = room.challenges.find((challenge) => challenge.id === 'am-dupe')
    assert.equal(dupe.rounds.length, 4)
    assert.deepEqual(dupe.rounds.map((round) => round.correctChoiceId), ['a', 'b', 'a', 'b'])
    assert.equal(dupe.minimumCorrectRounds, 3)
    for (const [id, count, threshold] of [
      ['am-ritaglio', 4, 3], ['am-dettaglio', 4, 3], ['am-artisti', 6, 4],
      ['am-divinita', 4, 3], ['am-simboli-dei', 3, 2], ['am-cartellino', 4, 3], ['am-pezzo-mito', 4, 3], ['am-indovina-mito', 4, 3],
      ['am-miti-dipinti', 3, 2], ['am-emoji', 4, 3],
      ['am-cultura', 10, 7], ['am-dante', 3, 2], ['am-dante-personaggi', 3, 2], ['am-opere-autori', 6, 4], ['am-completa-testo', 4, 3],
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
    const groups = room.weightedScoring.scoreGroups
    assert.equal(groups.length, 17)
    assert.deepEqual(groups.find(({ id }) => id === 'am-dante').challengeIds, ['am-dante', 'am-dante-personaggi'])
    for (const count of [11, 12, 17]) {
      const feedback = new Map(groups.slice(0, count).flatMap(({ challengeIds }) =>
        challengeIds.map((id) => [id, { isCorrect: true }])))
      assert.equal(computeWeightedRoomScore(room, feedback).isPassing, count >= 12)
    }
    const library = room.challenges.filter((challenge) => challenge.zoneId === 'la-biblioteca')
    assert.deepEqual(library.map((challenge) => challenge.id), ['am-opere-autori', 'am-completa-testo'])
    for (const challenge of [...library, room.challenges.find(({ id }) => id === 'am-cultura')]) {
      for (const score of [challenge.minimumCorrectRounds - 1, challenge.minimumCorrectRounds]) {
        const lockedRounds = Object.fromEntries(challenge.rounds.map((round, index) => {
          const answer = round.mode === 'free_text' ? round.acceptedAnswers[0].toUpperCase() + '!' : round.correctChoiceId
          return [round.id, { answer: index < score ? answer : 'risposta estranea' }]
        }))
        assert.equal(evaluate(challenge, { lockedRounds }).scoreEarned, score)
        assert.equal(evaluate(challenge, { lockedRounds }).isCorrect, score === challenge.minimumCorrectRounds)
      }
    }
    const { evaluateVisualRound } = await server.ssrLoadModule('/src/lib/visualChallengeRules.js')
    const passage = library.at(-1)
    const round = passage.rounds.find(({ id }) => id === 'parole-2')
    assert.equal(evaluateVisualRound(passage, round, 'la lanternà!').isCorrect, true)
    assert.equal(evaluateVisualRound(passage, round, 'lanterna').isCorrect, false)
    const titles = library[0].rounds.filter(({ id }) => id.startsWith('autore-'))
    assert.equal(titles.length, 3)
    assert.ok(titles.every(({ questionNote, assets, mode }) => questionNote && !questionNote.includes('«') && mode === 'free_text' && assets.length === 0))

    const divinities = room.challenges.find(({ id }) => id === 'am-divinita')
    const symbols = room.challenges.find(({ id }) => id === 'am-simboli-dei')
    const greekNames = divinities.rounds.map(({ answerFields }) => answerFields[0].acceptedAnswers[0])
    assert.ok(symbols.rounds.every(({ title }) => !greekNames.includes(title)))
    for (const round of divinities.rounds) {
      const names = round.answerFields.map(({ acceptedAnswers }) => acceptedAnswers.at(-1))
      assert.equal(evaluateVisualRound(divinities, round, names).isCorrect, true)
      assert.deepEqual(evaluateVisualRound(divinities, round, [names[0], '?']).fieldResults.map(({ isCorrect }) => isCorrect), [true, false])
      assert.equal(evaluateVisualRound(divinities, round, [names[1], names[0]]).isCorrect, false)
    }
    for (const round of symbols.rounds) {
      const [a, b] = round.correctChoiceIds
      assert.equal(evaluateVisualRound(symbols, round, [b, a]).isCorrect, true)
      for (const wrong of [[a], [a, a], [a, b, b]]) {
        assert.equal(evaluateVisualRound(symbols, round, wrong).isCorrect, false)
      }
      round.choices.forEach(({ imageSrc }) => assert.ok(existsSync(`public${imageSrc}`)))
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
