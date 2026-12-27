import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('la sala provvisoria conserva gruppi distinti e soglia quindici su venti', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { computeWeightedRoomScore } = await server.ssrLoadModule('/src/lib/challengeRewards.js')
    const { evaluateChallenge } = await server.ssrLoadModule('/src/lib/challengeRegistry.js')
    const room = getCategoryById('arte-mito-letteratura')
    assert.equal(room.mapHotspots.length, 7)
    assert.equal(room.mapHotspots.at(-1).id, 'gli-enigmi')
    assert.equal(room.challenges.at(-1).id, 'am-cultura')
    assert.equal(room.challenges.length, 20)
    assert.equal(new Set(room.challenges.map((challenge) => challenge.id)).size, 20)
    assert.ok(room.challenges.every((challenge) => challenge.creditReward === 0))
    const dupe = room.challenges.find((challenge) => challenge.id === 'am-dupe')
    assert.equal(dupe.rounds.length, 3)
    assert.deepEqual(dupe.rounds.map((round) => round.correctChoiceId), ['a', 'b', 'a'])
    assert.equal(dupe.minimumCorrectRounds, 2)
    for (const [id, count, threshold] of [
      ['am-ritaglio', 3, 2], ['am-dettaglio', 3, 2], ['am-artisti', 6, 4],
      ['am-divinita', 4, 3], ['am-simboli-dei', 3, 2], ['am-cartellino', 3, 3], ['am-pezzo-mito', 3, 2], ['am-indovina-mito', 3, 2], ['am-omero', 4, 3],
      ['am-miti-dipinti', 3, 2], ['am-emoji', 4, 3],
      ['am-cultura', 10, 7], ['am-dante', 3, 2], ['am-dante-personaggi', 3, 2], ['am-dante-geografia', 4, 3], ['am-opere-autori', 4, 3], ['am-completa-testo', 4, 3],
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
    assert.equal(groups.length, 20)
    assert.deepEqual(groups.find(({ id }) => id === 'am-dante').challengeIds, ['am-dante'])
    assert.deepEqual(groups.find(({ id }) => id === 'am-dante-personaggi').challengeIds, ['am-dante-personaggi'])
    assert.deepEqual(groups.find(({ id }) => id === 'am-dante-geografia').challengeIds, ['am-dante-geografia'])
    for (const count of [14, 15, 20]) {
      const feedback = new Map(groups.slice(0, count).flatMap(({ challengeIds }) =>
        challengeIds.map((id) => [id, { isCorrect: true }])))
      assert.equal(computeWeightedRoomScore(room, feedback).isPassing, count >= 15)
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
    const { evaluateVisualRound, canSubmitCartellino } = await server.ssrLoadModule('/src/lib/visualChallengeRules.js')
    const arianna = room.challenges.find(({ id }) => id === 'am-pezzo-mito')
    const { mazeNeighbors, canStepInMaze, restoreMazePath, isMazeComplete, evaluateMaze } =
      await server.ssrLoadModule('/src/lib/ariadneMaze.js')
    const { canSubmitVisualChallenge } = await server.ssrLoadModule('/src/lib/visualChallengeRules.js')
    const lockedMazes = {}
    for (const [index, round] of arianna.rounds.entries()) {
      const maze = round.maze
      const paths = []
      const traverse = (path) => {
        if (isMazeComplete(maze, path)) paths.push(path)
        for (const next of mazeNeighbors(maze, path.at(-1))) {
          if (canStepInMaze(maze, path, next)) traverse([...path, next])
        }
      }
      traverse([maze.entrance])
      assert.equal(paths.length, index === 2 ? 16 : 8)
      const correct = paths.filter((path) => evaluateMaze(maze, path).isCorrect)
      assert.equal(correct.length, 1)
      assert.deepEqual(restoreMazePath(maze, JSON.parse(JSON.stringify(correct[0]))), correct[0])
      assert.equal(isMazeComplete(maze, [...correct[0], maze.entrance]), false)
      assert.equal(isMazeComplete(maze, [maze.entrance, maze.exit]), false)
      lockedMazes[round.id] = { answer: index === 2 ? paths.find((path) => !evaluateMaze(maze, path).isCorrect) : correct[0] }
    }
    assert.equal(canSubmitVisualChallenge(arianna, {}, 0, { lockedRounds: lockedMazes }), true)
    assert.equal(evaluate(arianna, { lockedRounds: lockedMazes }).scoreEarned, 2)
    assert.equal(evaluate(arianna, { lockedRounds: lockedMazes }).isCorrect, true)
    assert.equal(canSubmitVisualChallenge(arianna, {}, 0, { lockedRounds: { perseo: { answer: '0' } } }), false)
    const passage = library.at(-1)
    const round = passage.rounds.find(({ id }) => id === 'parole-2')
    assert.equal(evaluateVisualRound(passage, round, 'la lanternà!').isCorrect, true)
    assert.equal(evaluateVisualRound(passage, round, 'lanterna').isCorrect, false)
    const titles = library[0].rounds.filter(({ id }) => id.startsWith('autore-'))
    assert.equal(titles.length, 2)
    assert.equal(library[0].rounds.filter(({ id }) => id.startsWith('estratto-')).length, 2)
    assert.deepEqual(room.challenges.filter(({ zoneId }) => zoneId === 'le-storie').map(({ id }) => id), ['am-pezzo-mito', 'am-indovina-mito', 'am-miti-dipinti', 'am-omero'])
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
      assert.equal(round.mode, 'multiple_choice')
      assert.equal(round.choices.length, 4)
      const correctPair = round.choices.find(({ id }) => id === round.correctChoiceId)
      const [a, b] = correctPair.assets.map(({ id }) => id)
      assert.equal(evaluateVisualRound(symbols, round, round.correctChoiceId).isCorrect, true)
      assert.equal(evaluateVisualRound(symbols, round, [b, a]).isCorrect, true)
      for (const wrong of [[a], [a, a], [a, b, b]]) {
        assert.equal(evaluateVisualRound(symbols, round, wrong).isCorrect, false)
      }
      assert.ok(round.choices.filter(({ id }) => id !== round.correctChoiceId).some(({ assets }) => assets.some(({ id }) => id === a)))
      for (const choice of round.choices) {
        assert.equal(choice.assets.length, 2)
        choice.assets.forEach(({ src }) => assert.ok(existsSync(`public${src}`)))
        assert.equal(evaluateVisualRound(symbols, round, choice.id).isCorrect, choice.id === round.correctChoiceId)
      }
    }

    const cartellino = room.challenges.find(({ id }) => id === 'am-cartellino')
    assert.equal(cartellino.simultaneousRounds, true)
    const matchingCards = Object.fromEntries(cartellino.rounds.map(({ id, correctChoiceId }) => [id, correctChoiceId]))
    const cardDraft = { multiRoundAnswers: matchingCards }
    assert.equal(canSubmitCartellino(cartellino, cardDraft), true)
    assert.equal(evaluate(cartellino, cardDraft).isCorrect, true)
    assert.equal(canSubmitCartellino(cartellino, { multiRoundAnswers: {} }), false)
    assert.equal(canSubmitCartellino(cartellino, { multiRoundAnswers: { ...matchingCards, 'cartellino-3': '1' } }), false)
    assert.equal(canSubmitCartellino(cartellino, { multiRoundAnswers: { ...matchingCards, 'cartellino-3': 'none' } }), false)
    const swapped = { multiRoundAnswers: { ...matchingCards, 'cartellino-1': '1', 'cartellino-2': '0' } }
    assert.equal(canSubmitCartellino(cartellino, swapped), true)
    assert.equal(evaluate(cartellino, swapped).isCorrect, false)

    const { default: MultiRoundQuizChallenge } = await server.ssrLoadModule('/src/components/challenges/templates/MultiRoundQuizChallenge.jsx')
    const htmlFor = (challenge, draftAnswer) => renderToStaticMarkup(createElement(MultiRoundQuizChallenge, {
      challenge, draftAnswer, challengeState: {}, onDraftAnswerChange() {}, onSubmit() {},
    }))
    const cardsHtml = htmlFor(cartellino, {})
    assert.equal((cardsHtml.match(/<article\b/g) ?? []).length, 3)
    assert.equal((cardsHtml.match(/type="submit"/g) ?? []).length, 1)
    assert.equal((cardsHtml.match(/type="radio"/g) ?? []).length, 9)
    const symbolsHtml = htmlFor(symbols, { roundChoiceOrders: { [symbols.rounds[0].id]: ['martello', 'alloro'] } })
    assert.equal((symbolsHtml.match(/type="radio"/g) ?? []).length, 4)
    assert.equal((symbolsHtml.match(/<img\b/g) ?? []).length, 8)

    const homer = room.challenges.find(({ id }) => id === 'am-omero')
    const factions = homer.rounds[0]
    const correctFactions = factions.answerFields.map(({ acceptedAnswers }) => acceptedAnswers[0])
    const oneWrong = [...correctFactions]
    oneWrong[0] = 'troiani'
    assert.equal(evaluateVisualRound(homer, factions, correctFactions).isCorrect, true)
    assert.equal(evaluateVisualRound(homer, factions, oneWrong).isCorrect, true)
    assert.equal(evaluateVisualRound(homer, factions, correctFactions.slice(0, 5)).isCorrect, false)
    const twoWrong = [...oneWrong]
    twoWrong[1] = 'achei'
    assert.equal(evaluateVisualRound(homer, factions, twoWrong).isCorrect, false)
    assert.equal((htmlFor(homer, {}).match(/type="radio"/g) ?? []).length, 12)
    const resumedFactions = htmlFor(homer, { multiRoundAnswers: { [factions.id]: oneWrong } })
    assert.equal((resumedFactions.match(/checked=""/g) ?? []).length, 6)
    const homerLocks = Object.fromEntries(homer.rounds.map((round) => [round.id, { answer: round.mode === 'classification' ? correctFactions : round.correctOrder ?? round.correctChoiceId }]))
    assert.equal(evaluate(homer, { lockedRounds: homerLocks }).scoreEarned, 4)
    homerLocks[factions.id].answer = twoWrong
    assert.equal(evaluate(homer, { lockedRounds: homerLocks }).isCorrect, true)
    homerLocks[homer.rounds[1].id].answer = 'a'
    assert.equal(evaluate(homer, { lockedRounds: homerLocks }).isCorrect, false)

    const dante = room.challenges.filter(({ zoneId }) => zoneId === 'il-viaggio-di-dante')
    assert.deepEqual(dante.map(({ id }) => id), ['am-dante-geografia', 'am-dante-personaggi', 'am-dante'])
    const [geography, people, episodes] = dante
    assert.deepEqual(geography.rounds.map(({ id }) => id.split('-')[0]), ['geografia', 'geografia', 'contrappasso', 'contrappasso'])
    assert.ok(people.rounds.every((round) => round.mode === 'free_text' && round.prompt.includes('«') && round.acceptedAnswers.length > 0))
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const episodeDraft = createInitialDraftAnswerForChallenge(episodes)
    for (const round of episodes.rounds) {
      assert.equal(round.mode, 'ordering')
      assert.equal(round.choices.length, 4)
      assert.equal(round.correctOrder.length, 4)
      assert.deepEqual(new Set(round.correctOrder), new Set(round.choices.map(({ id }) => id)))
      assert.notDeepEqual(episodeDraft.roundChoiceOrders[round.id], round.correctOrder)
      assert.equal(evaluateVisualRound(episodes, round, round.correctOrder).isCorrect, true)
      assert.equal(evaluateVisualRound(episodes, round, [...round.correctOrder].reverse()).isCorrect, false)
      assert.equal(evaluateVisualRound(episodes, round, Array(4).fill(round.correctOrder[0])).isCorrect, false)
    }
    const episodeLocks = Object.fromEntries(episodes.rounds.map(({ id, correctOrder }) => [id, { answer: correctOrder }]))
    assert.equal(evaluate(episodes, { lockedRounds: episodeLocks }).isCorrect, true)
    episodeLocks[episodes.rounds[0].id].answer = [...episodes.rounds[0].correctOrder].reverse()
    assert.equal(evaluate(episodes, { lockedRounds: episodeLocks }).scoreEarned, 2)
    episodeLocks[episodes.rounds[1].id].answer = []
    assert.equal(evaluate(episodes, { lockedRounds: episodeLocks }).isCorrect, false)
    const firstEpisode = episodes.rounds[0]
    const episodeMarkup = htmlFor(episodes, episodeDraft)
    assert.equal((episodeMarkup.match(/>Su<\/button>/g) ?? []).length, 4)
    const resumedMarkup = htmlFor(episodes, { ...episodeDraft, multiRoundAnswers: { [firstEpisode.id]: firstEpisode.correctOrder } })
    const orderedLabels = firstEpisode.correctOrder.map((id) => firstEpisode.choices.find((choice) => choice.id === id).text)
    assert.ok(orderedLabels.slice(1).every((label, index) => resumedMarkup.indexOf(label) > resumedMarkup.indexOf(orderedLabels[index])))

    // Short navigation smoke: an aggregate submission, two zone boundaries and room completion.
    const { useChallengeSession } = await server.ssrLoadModule('/src/hooks/useChallengeSession.js')
    for (const [id, nextId] of [['am-cartellino', 'am-divinita'], ['am-simboli-dei', 'am-pezzo-mito'], ['am-omero', 'am-opere-autori'], ['am-dante', 'am-emoji'], ['am-cultura', null]]) {
      const current = room.challenges.find((entry) => entry.id === id)
      const draft = createInitialDraftAnswerForChallenge(current)
      for (const round of current.rounds) {
        const answer = round.mode === 'classification' ? round.answerFields.map(({ acceptedAnswers }) => acceptedAnswers[0])
          : round.correctOrder ?? (round.mode === 'free_text' ? round.acceptedAnswers[0] : round.correctChoiceId)
        if (current.simultaneousRounds) draft.multiRoundAnswers[round.id] = answer
        else draft.lockedRounds[round.id] = { answer, visibleCount: 1 }
      }
      draft.roundCursor = current.rounds.length - 1
      const prior = nextId === null ? room.challenges.filter(({ id: other }) => other !== id) : []
      const persisted = {
        currentChallengeId: id,
        challengeResults: Object.fromEntries(prior.map(({ id }) => [id, { attemptedChallengeId: id, isCorrect: true }])),
        draftAnswersByChallengeId: { [id]: draft },
      }
      let advanced = false
      let session
      function SessionHarness() {
        session = useChallengeSession(room, '', persisted)
        if (!advanced) {
          advanced = true
          const feedback = session.submitChallenge()
          assert.ok(feedback?.isCorrect, id)
          assert.equal(session.goToNextChallenge({ submittedFeedback: feedback })?.id ?? null, nextId)
        }
        return null
      }
      renderToStaticMarkup(createElement(SessionHarness))
      assert.equal(session.currentChallengeId, nextId ?? id)
      assert.equal(session.isComplete, nextId === null)
      assert.equal(session.hasFeedback, false)
      assert.equal(session.resolvedChallengeCount, prior.length + 1)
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
