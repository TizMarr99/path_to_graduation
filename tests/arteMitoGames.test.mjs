import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { createServer } from 'vite'

const sequence = [
  'am-dupe', 'am-ritaglio', 'am-dettaglio', 'am-ombre-rubate',
  'am-artisti', 'am-illusioni', 'am-cartellino',
  'am-divinita', 'am-simboli-dei',
  'am-pezzo-mito', 'am-indovina-mito', 'am-miti-dipinti', 'am-tela-ritorno',
  'am-opere-autori', 'am-completa-testo', 'am-dante', 'am-emoji', 'am-cultura',
]

test('Arte, Mitologia e Letteratura: catalogo, soglie, bozza e feedback', async (t) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { getCategoryById } = await server.ssrLoadModule('/src/lib/challengeData.js')
    const { computeWeightedRoomScore } = await server.ssrLoadModule('/src/lib/challengeRewards.js')
    const { evaluateChallenge } = await server.ssrLoadModule('/src/lib/challengeRegistry.js')
    const { withArtArchiveCatalog } = await server.ssrLoadModule('/src/lib/artArchive.js')
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const { canSubmitVisualChallenge, evaluateVisualRound } = await server.ssrLoadModule('/src/lib/visualChallengeRules.js')
    const { countRoutePoints, countVerseWords, assignArtSlot, initialArtView, scoreIllusion, isTelaCorrect } =
      await server.ssrLoadModule('/src/lib/artGames.js')
    const { canStepInMaze, mazeNeighbors, restoreMazePath, isMazeComplete, evaluateMaze } =
      await server.ssrLoadModule('/src/lib/ariadneMaze.js')
    const room = getCategoryById('arte-mito-letteratura')
    const game = (id) => room.challenges.find((entry) => entry.id === id)
    const evaluate = (challenge, draftAnswer) => evaluateChallenge({ category: room, challenge, draftAnswer, challengeState: {} })
    const canSubmit = (challenge, draft, state = {}) => canSubmitVisualChallenge(challenge, state, Date.now(), draft)

    await t.test('sette zone, diciotto gruppi, peso uniforme, media disponibili e vittoria a 14/18', () => {
      assert.equal(room.mapHotspots.length, 7)
      assert.deepEqual(room.challenges.map(({ id }) => id), sequence)
      assert.deepEqual(room.weightedScoring.scoreGroups.map(({ id }) => id), sequence)
      for (const [index, challenge] of room.challenges.entries()) {
        assert.equal(challenge.creditReward, 0)
        assert.equal(new Set(challenge.rounds.map(({ id }) => id)).size, challenge.rounds.length)
        const group = room.weightedScoring.scoreGroups[index]
        assert.equal(group.weight, 1)
        assert.deepEqual(group.challengeIds, [challenge.id])
        function checkAssets(node) {
          if (!node || typeof node !== 'object') return
          for (const value of Object.values(node)) {
            if (typeof value === 'string' && value.startsWith('/arte-mito/')) {
              assert.ok(existsSync('public' + value), value)
            } else checkAssets(value)
          }
        }
        checkAssets(challenge)
      }
      for (const count of [13, 14, 18]) {
        const feedback = new Map(sequence.slice(0, count).map((id) => [id, { isCorrect: true }]))
        assert.equal(computeWeightedRoomScore(room, feedback).isPassing, count >= 14)
      }
      const artRounds = room.challenges.reduce((count, challenge) =>
        count + (['inferno', 'weaving'].includes(challenge.artGame) ? 1 : challenge.rounds.length), 0)
      assert.equal(artRounds, 65)
    })

    await t.test('Tela: spostamento, ordine dopo il refresh e soglie indipendenti', () => {
      const tela = game('am-tela-ritorno')
      const draft = createInitialDraftAnswerForChallenge(tela)
      const [a, b, c, d, e, f] = tela.correctOrder
      assert.equal(tela.minimumCorrectRounds, 8)
      assert.equal(canSubmit(tela, draft), false)
      assert.deepEqual(draft.artPieceOrder, ['eea', 'morti', 'sirene', 'ogigia', 'stretto', 'ciclopi'])
      assert.deepEqual(draft.telaLockedIds, [])
      const route = [a, c, d, e, b, f]
      assert.equal(countRoutePoints(route, tela.correctOrder), 5)
      assert.deepEqual(assignArtSlot(route, 4, c), [a, b, d, e, c, f])
      assert.equal(countRoutePoints([a, a, b, c, e, f], tela.correctOrder), 5)
      draft.orderedItemIds = [b, a, d, c, e, f]
      draft.multiRoundAnswers = Object.fromEntries(tela.rounds.map((round, index) =>
        [round.id, index < 4 ? round.acceptedAnswers[0] : 'altro']))
      const resumed = JSON.parse(JSON.stringify(draft))
      assert.equal(canSubmit(tela, resumed), false)
      resumed.telaLockedIds = [a, b, c, d, e]
      assert.equal(canSubmit(tela, resumed), false)
      resumed.telaLockedIds = [a, b, c, d, e, a]
      assert.equal(canSubmit(tela, resumed), false)
      resumed.telaLockedIds = [a, b, c, d, e, f]
      assert.equal(canSubmit(tela, resumed), true)
      assert.equal(evaluate(tela, resumed).scoreEarned, 8)
      assert.equal(evaluate(tela, resumed).isCorrect, true)
      resumed.orderedItemIds = tela.correctOrder
      resumed.multiRoundAnswers.draftUnknown = 'sconosciuto'
      resumed.multiRoundAnswers.sirene = 'altro'
      assert.equal(evaluate(tela, resumed).scoreEarned, 9)
      assert.equal(evaluate(tela, resumed).isCorrect, false)
      resumed.orderedItemIds = [f, e, d, a, b, c]
      resumed.multiRoundAnswers = Object.fromEntries(tela.rounds.map((round) => [round.id, round.acceptedAnswers[0]]))
      assert.equal(evaluate(tela, resumed).scoreEarned, 9)
      assert.equal(evaluate(tela, resumed).isCorrect, false)
      delete resumed.telaLockedIds
      assert.equal(canSubmit(tela, resumed), true)
      resumed.orderedItemIds = [a, a, b, c, d, e]
      assert.equal(canSubmit(tela, resumed), false)
      const aliases = { ciclopi: 'Mi chiamo Nessuno', eea: 'dio Hermes', morti: 'Tiresias',
        sirene: "cera d’ape", stretto: 'Scylla', ogigia: "L'IMMORTALITA" }
      for (const round of tela.rounds) {
        assert.equal(isTelaCorrect(round, aliases[round.id]), true)
        assert.equal(isTelaCorrect(round, ''), false)
      }
    })

    await t.test('I giochi ritirati restano accessibili negli archivi del prototipo', () => {
      const historical = { challengeResults: {
        'am-dante-personaggi': { isCorrect: true }, 'am-dante': { isCorrect: true }, 'am-omero': { isCorrect: false },
      } }
      const archive = withArtArchiveCatalog(room, historical)
      assert.deepEqual(archive.challenges.map(({ id }) => id), ['am-omero', 'am-dante', 'am-dante-personaggi'])
      assert.equal(archive.challenges[1].title, 'Episodi')
      assert.equal(room.challenges.length, 18)
      const updated = { challengeResults: { ...historical.challengeResults, 'am-tela-ritorno': { isCorrect: true } } }
      assert.equal(withArtArchiveCatalog(room, updated), room)
    })

    await t.test('Inferno: 12 risposte, coppia in entrambi gli ordini e tre requisiti di vittoria', () => {
      const inferno = game('am-dante')
      const answerFor = (round, index, circles, people, reasons) => [
        index < circles ? round.acceptedAnswers[0] : '?',
        index < people ? round.art.people.map((aliases) => aliases[0]).reverse().join(' e ') : '?',
        index < reasons ? round.correctChoiceId : round.choices.find(({ id }) => id !== round.correctChoiceId).id,
      ]
      for (const [circles, people, reasons, pass] of [
        [3, 3, 2, true], [4, 3, 1, true], [4, 4, 0, true], [3, 3, 1, false], [2, 4, 4, false], [4, 2, 4, false],
      ]) {
        const multiRoundAnswers = Object.fromEntries(inferno.rounds.map((round, i) => [round.id, answerFor(round, i, circles, people, reasons)]))
        const draft = { multiRoundAnswers }
        assert.equal(canSubmit(inferno, draft), true)
        const feedback = evaluate(inferno, draft)
        assert.equal(feedback.isCorrect, pass)
        assert.equal(feedback.scoreEarned, circles + people + reasons)
        assert.equal(feedback.maxScore, 12)
      }
      assert.equal(canSubmit(inferno, { multiRoundAnswers: { 'cerchio-ii': ['Lussuriosi', 'Francesca e Paolo'] } }), false)
    })

    await t.test('Cartellino: categorie ripetibili, due fasi e punteggio distinto', () => {
      const labels = game('am-cartellino')
      const draft = createInitialDraftAnswerForChallenge(labels)
      for (const [index, round] of labels.rounds.entries()) {
        assert.equal(draft.roundChoiceOrders[round.id].length, 4)
        assert.ok(draft.roundChoiceOrders[round.id].every((id) => id.startsWith('correzione')))
        draft.lockedRounds[round.id] = { answer: index < 4 ? round.correctChoiceId : 'campo1' }
        draft.multiRoundAnswers[round.id] = round.art.correctCorrectionId
      }
      // Ignore a correction from an older draft if the wrong field was marked.
      assert.equal(evaluate(labels, draft).scoreEarned, 8)
      delete draft.multiRoundAnswers.c5
      delete draft.multiRoundAnswers.c4
      assert.equal(canSubmit(labels, draft), false)
      draft.multiRoundAnswers.c4 = labels.rounds[3].art.corrections.find(
        ({ id }) => id !== labels.rounds[3].art.correctCorrectionId).id
      assert.equal(canSubmit(labels, JSON.parse(JSON.stringify(draft))), true)
      assert.equal(evaluate(labels, draft).scoreEarned, 7)
      assert.equal(evaluate(labels, draft).isCorrect, true)
      const wrong = labels.rounds[0].art.corrections.find(({ id }) => id !== labels.rounds[0].art.correctCorrectionId)
      draft.multiRoundAnswers.c1 = wrong.id
      assert.equal(evaluate(labels, draft).isCorrect, false)
      draft.multiRoundAnswers = {}
      for (const round of labels.rounds) {
        draft.lockedRounds[round.id] = { answer: round.choices.find(({ id }) => id !== round.correctChoiceId).id }
      }
      assert.equal(canSubmit(labels, draft), true)
      assert.equal(evaluate(labels, draft).scoreEarned, 0)
      delete draft.lockedRounds.c5
      assert.equal(canSubmit(labels, draft), false)
    })

    await t.test('Ombre: la visione va conclusa, il solo autore non basta', () => {
      const shadows = game('am-ombre-rubate')
      const draft = createInitialDraftAnswerForChallenge(shadows)
      const now = Date.now()
      const state = { observationDeadlines: { o1: now - 1, o2: now + 60000 } }
      draft.lockedRounds = { o1: { answer: 'Mirone' }, o2: { answer: 'Le Penseur' } }
      assert.equal(canSubmit(shadows, draft, state), false)
      state.observationDeadlines.o2 = now - 1
      assert.equal(canSubmit(shadows, draft, state), true)
      assert.equal(evaluate(shadows, draft).isCorrect, false)
      draft.lockedRounds.o1.answer = 'Il Discobolo'
      assert.equal(evaluate(shadows, draft).isCorrect, true)
      assert.ok(shadows.rounds.every((round) => round.assets.length === 4 && round.solutionAssets.length === 1))
    })

    await t.test('Illusioni: risposte nuove e storiche contano come un’opera, con soglia 2/3', () => {
      const illusions = game('am-illusioni')
      const [holbein, arcimboldo, dali] = illusions.rounds
      const first = { view: { ...initialArtView, rotation: 23, angle: 83 }, choice: holbein.correctChoiceId }
      assert.equal(scoreIllusion(holbein, { ...first, second: holbein.art.second.correctChoiceId }), 1)
      assert.equal(scoreIllusion(holbein, { ...first, view: initialArtView }), 0)
      const draft = { lockedRounds: {
        il1: { answer: holbein.art.observation.correctChoiceId },
        il2: { answer: { view: { ...initialArtView, rotation: 180 }, choice: arcimboldo.correctChoiceId,
          second: [[.5, .67], [.4, .67]] } },
        il3: { answer: { view: initialArtView, choice: dali.correctChoiceId } },
      } }
      assert.equal(canSubmit(illusions, draft), true)
      assert.equal(evaluate(illusions, draft).scoreEarned, 2)
      assert.equal(evaluate(illusions, draft).isCorrect, true)
      draft.lockedRounds.il2.answer.second = [[.4, .67], [.4, .67]]
      assert.equal(evaluate(illusions, draft).isCorrect, false)
    })

    await t.test('Dora Maar richiede entrambi gli abbinamenti e conserva i risultati precedenti', () => {
      const artists = game('am-artisti')
      const round = artists.rounds.find(({ id }) => id === 'in4')
      const check = (answer) => evaluateVisualRound(artists, round, answer).isCorrect
      assert.equal(check(['di-fronte', 'verso-destra']), true)
      assert.equal(check(['verso-destra', 'di-fronte']), false)
      assert.equal(check(['di-fronte']), false)
      assert.equal(check('occhi'), true)
      assert.equal(check('opzione3'), true)
      assert.equal(check('opzione2'), false)
    })

    await t.test('Restauro, coordinate indipendenti dallo schermo, versi riallineati e doppio nome', () => {
      for (const round of game('am-ritaglio').rounds) {
        assert.equal(round.correctOrder.length, 10)
        assert.equal(round.choices.length, 12)
        assert.equal(evaluateVisualRound(game('am-ritaglio'), round, round.correctOrder).isCorrect, true)
        assert.equal(evaluateVisualRound(game('am-ritaglio'), round, round.art.previousOrder).isCorrect, true)
        const falseTile = round.choices.find(({ id }) => !round.correctOrder.includes(id)).id
        assert.equal(evaluateVisualRound(game('am-ritaglio'), round, [falseTile, ...round.correctOrder.slice(1)]).isCorrect, false)
      }
      const detail = game('am-dettaglio')
      assert.equal(evaluateVisualRound(detail, detail.rounds[0], [.62, .72]).isCorrect, true)
      assert.equal(evaluateVisualRound(detail, detail.rounds[0], [.62, .42]).isCorrect, false)
      const verses = game('am-completa-testo')
      const leopardi = verses.rounds[0]
      assert.equal(countVerseWords('e questa siepe da tanta parte', leopardi.solutionLabel), 6)
      assert.equal(evaluateVisualRound(verses, leopardi, 'e questa siepe da tanta parte').isCorrect, true)
      assert.equal(evaluateVisualRound(verses, leopardi, 'questa siepe tanta parte').isCorrect, false)
      for (const round of game('am-divinita').rounds) {
        const names = round.answerFields.map(({ acceptedAnswers }) => acceptedAnswers.at(-1))
        assert.equal(evaluateVisualRound(game('am-divinita'), round, names).isCorrect, true)
        assert.equal(evaluateVisualRound(game('am-divinita'), round, [...names].reverse()).isCorrect, false)
      }
    })

    await t.test('Arianna conserva i tre labirinti, una soluzione per griglia e la ripresa del filo', () => {
      const arianna = game('am-pezzo-mito')
      const locks = {}
      for (const [index, round] of arianna.rounds.entries()) {
        const { maze } = round
        const paths = []
        function traverse(path) {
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
        locks[round.id] = { answer: index === 2 ? paths.find((path) => !evaluateMaze(maze, path).isCorrect) : correct[0] }
      }
      assert.equal(canSubmit(arianna, { lockedRounds: locks }), true)
      assert.equal(evaluate(arianna, { lockedRounds: locks }).scoreEarned, 2)
      assert.equal(canSubmit(arianna, { lockedRounds: { perseo: { answer: '0' } } }), false)
    })
  } finally {
    await server.close()
  }
})
