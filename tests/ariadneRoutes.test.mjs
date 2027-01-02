import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { canStepInMaze, evaluateMaze, isMazeComplete, mazeNeighbors, restoreMazePath } from '../src/lib/ariadneMaze.js'

const room = JSON.parse(readFileSync(new URL('../src/data/categories/arte-mito-letteratura.json', import.meta.url)))
const challenge = room.challenges.find(({ id }) => id === 'am-pezzo-mito')

function completePaths(maze) {
  const paths = []
  function visit(path) {
    if (isMazeComplete(maze, path)) paths.push(path)
    for (const next of mazeNeighbors(maze, path.at(-1))) {
      if (canStepInMaze(maze, path, next)) visit([...path, next])
    }
  }
  visit([maze.entrance])
  return paths
}

test('Arianna route graph has 8, 8, and 16 complete paths, with one correct route each', () => {
  for (const [index, round] of challenge.rounds.entries()) {
    const { maze } = round
    const paths = completePaths(maze)
    assert.equal(paths.length, [8, 8, 16][index], round.id)
    assert.equal(paths.filter((path) => evaluateMaze(maze, path).isCorrect).length, 1, round.id)
    assert.ok(paths.some((path) => !evaluateMaze(maze, path).isCorrect), round.id)
    for (const path of paths) assert.deepEqual(restoreMazePath(maze, structuredClone(path)), path)
  }
})

test('restoring a route truncates invalid steps and rewind forbids revisiting cells', () => {
  for (const { maze } of challenge.rounds) {
    const path = completePaths(maze)[0]
    const branch = [...path, maze.entrance]
    assert.deepEqual(restoreMazePath(maze, branch), path)
    assert.deepEqual(restoreMazePath(maze, ['not-the-entrance', ...path]), [maze.entrance])
    assert.equal(canStepInMaze(maze, path.slice(0, 2), maze.entrance), false)
    assert.equal(isMazeComplete(maze, [...path, maze.entrance]), false)
  }
})

test('the Minotaur encounter opens only after two medallions and must be crossed', () => {
  const { maze } = challenge.rounds[2]
  const encounter = maze.encounter
  assert.equal(encounter.afterNodes, 2)
  const path = completePaths(maze).find((route) => route.includes(encounter.cell))
  const encounterIndex = path.indexOf(encounter.cell)
  const before = path.slice(0, encounterIndex)
  assert.equal(maze.medallions.filter(({ id }) => before.includes(id)).length, 2)
  assert.equal(canStepInMaze(maze, before, encounter.cell), true)
  assert.equal(canStepInMaze(maze, [maze.entrance], encounter.cell), false)
  assert.equal(isMazeComplete(maze, path.filter((cell) => cell !== encounter.cell)), false)
})

test('a resumed local draft keeps locked rounds and restores the current round at the encounter', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { createInitialDraftAnswerForChallenge } = await server.ssrLoadModule('/src/lib/challengeDraftState.js')
    const { useChallengeSession } = await server.ssrLoadModule('/src/hooks/useChallengeSession.js')
    const { getArtRoomGameMusic } = await server.ssrLoadModule('/src/lib/artRoomSoundtrack.js')
    const tracks = challenge.rounds.map((_, roundCursor) => getArtRoomGameMusic(challenge, { roundCursor }).src)
    assert.equal(new Set(tracks).size, challenge.rounds.length)
    for (const track of tracks) assert.ok(readFileSync(new URL('../public' + track, import.meta.url)).length)
    const draft = createInitialDraftAnswerForChallenge(challenge)
    for (const round of challenge.rounds.slice(0, 2)) {
      draft.lockedRounds[round.id] = { answer: completePaths(round.maze)[0], visibleCount: 1 }
    }
    const currentRound = challenge.rounds[2]
    const currentPath = completePaths(currentRound.maze).find((path) => path.includes(currentRound.maze.encounter.cell))
    draft.roundCursor = 2
    draft.multiRoundAnswers[currentRound.id] = currentPath.slice(0, currentPath.indexOf(currentRound.maze.encounter.cell) + 1)
    draft.mazeEncounterSeen = { [currentRound.id]: false }
    const persistedSession = {
      currentChallengeId: challenge.id,
      draftAnswersByChallengeId: { [challenge.id]: JSON.parse(JSON.stringify(draft)) },
    }
    let restored
    function Harness() {
      restored = useChallengeSession(room, challenge.id, persistedSession)
      return null
    }
    renderToStaticMarkup(createElement(Harness))
    assert.equal(restored.currentChallenge.id, challenge.id)
    assert.equal(restored.draftAnswer.roundCursor, 2)
    assert.deepEqual(restored.draftAnswer.lockedRounds, draft.lockedRounds)
    assert.deepEqual(restored.draftAnswer.multiRoundAnswers[currentRound.id], draft.multiRoundAnswers[currentRound.id])
    assert.equal(restored.draftAnswer.mazeEncounterSeen[currentRound.id], false)
    assert.equal(getArtRoomGameMusic(challenge, restored.draftAnswer).pause, true)
    assert.equal(getArtRoomGameMusic(challenge, {
      ...restored.draftAnswer, mazeEncounterSeen: { [currentRound.id]: true },
    }).pause, false)
    assert.equal(restoreMazePath(currentRound.maze, restored.draftAnswer.multiRoundAnswers[currentRound.id]).at(-1), currentRound.maze.encounter.cell)
  } finally { await server.close() }
})

test('only the current pair can be tied, including after rewind', () => {
  for (const { maze } of challenge.rounds) {
    for (const path of completePaths(maze)) {
      for (let i = 1; i < path.length; i++) {
        const before = path.slice(0, i)
        const question = maze.questions.find(q => q.cells.includes(path[i]))
        if (!question) continue
        const other = question.cells.find(cell => cell !== path[i])
        assert.equal(canStepInMaze(maze, before, other), true)
        const after = path.slice(0, i + 2)
        assert.equal(canStepInMaze(maze, after, other), false)
        assert.equal(canStepInMaze(maze, after.slice(0, -2), other), true)
      }
    }
  }
})

test('Perseus cannot take the shortcut to the exit or tie the earlier helmet', () => {
  const { maze } = challenge.rounds[1]
  const path = ['0', '1', '11', '12', '22']
  assert.equal(canStepInMaze(maze, path.slice(0, 3), '10'), false)
  assert.equal(canStepInMaze(maze, path, '23'), false)
  assert.deepEqual(restoreMazePath(maze, [...path, '23']), path)
  assert.equal(canStepInMaze(maze, [...path, '32', '33', '43', '44', '34', '24'], '23'), true)
})
