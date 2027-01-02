export function mazePoint(cell, size) {
  const index = Number(cell)
  return [((Math.floor(index / 10) + 0.5) / size) * 100, (((index % 10) + 0.5) / size) * 100]
}

export function mazeNeighbors(maze, cell) {
  return maze.passages.flatMap(([a, b]) => a === cell ? [b] : b === cell ? [a] : [])
}

export function mazeNodes(maze, path) {
  const medallions = new Map(maze.medallions.map((node) => [node.id, node]))
  return path.flatMap((cell) => medallions.has(cell) ? [medallions.get(cell)] : [])
}

export function isMazeExitOpen(maze, path) {
  return mazeNodes(maze, path).length === maze.questions.length &&
    (!maze.encounter || path.includes(maze.encounter.cell))
}

export function canStepInMaze(maze, path, next) {
  if (path.at(-1) === maze.exit || path.includes(next) ||
      !mazeNeighbors(maze, path.at(-1)).includes(next)) return false
  if (next === maze.exit) return isMazeExitOpen(maze, path)
  const encounter = maze.encounter
  const nodes = mazeNodes(maze, path).length
  if (next === encounter?.cell) return nodes === encounter.afterNodes
  if (maze.medallions.some((node) => node.id === next)) {
    if (encounter && !path.includes(encounter.cell) && nodes >= encounter.afterNodes) return false
    return maze.questions[nodes]?.cells.includes(next) ?? false
  }
  return true
}

export function restoreMazePath(maze, answer) {
  const path = [maze.entrance]
  if (!Array.isArray(answer) || answer[0] !== maze.entrance) return path
  for (const cell of answer.slice(1)) {
    if (!canStepInMaze(maze, path, cell)) break
    path.push(cell)
  }
  return path
}

export function isMazeComplete(maze, answer) {
  const path = restoreMazePath(maze, answer)
  return path.length === answer?.length && path.at(-1) === maze.exit && isMazeExitOpen(maze, path)
}

export function evaluateMaze(maze, path) {
  const nodes = mazeNodes(maze, Array.isArray(path) ? path : [])
  const byCell = new Map(maze.medallions.map((node) => [node.id, node.label]))
  const fieldResults = maze.questions.map((question, index) => ({
    label: nodes[index]?.label ?? 'Nessun medaglione',
    expected: byCell.get(question.correctCell),
    isCorrect: nodes[index]?.id === question.correctCell,
  }))
  return {
    isCorrect: isMazeComplete(maze, path) && fieldResults.every((field) => field.isCorrect),
    solution: fieldResults.map((field) => field.expected).join(' → '),
    fieldResults,
  }
}
