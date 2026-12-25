export const SIDE = 9
export const MINES = 10

export type Cell = { mine: boolean; open: boolean; flag: boolean; near: number }
export type Game = { state: "new" | "playing" | "won" | "lost"; cells: readonly Cell[]; /** The mine that was stepped on. */ hit?: number }

export const newGame = (): Game => ({
  state: "new",
  cells: Array.from({ length: SIDE * SIDE }, () => ({ mine: false, open: false, flag: false, near: 0 })),
})

export function neighbours(at: number): number[] {
  const row = Math.floor(at / SIDE)
  const column = at % SIDE
  return [-1, 0, 1]
    .flatMap((down) => [-1, 0, 1].map((right) => [row + down, column + right] as const))
    .filter(([r, c]) => r >= 0 && r < SIDE && c >= 0 && c < SIDE && !(r === row && c === column))
    .map(([r, c]) => r * SIDE + c)
}

/** Mines go down with the first step, and never on it or next to it, so every game starts with some open ground. */
function layMines(cells: readonly Cell[], first: number, random: () => number): Cell[] {
  const free = cells.map((_, at) => at).filter((at) => at !== first && !neighbours(first).includes(at))
  const mines = new Set<number>()
  while (mines.size < MINES) {
    const at = free[Math.floor(random() * free.length)]
    if (at !== undefined) mines.add(at)
  }
  return cells.map((cell, at) => ({ ...cell, mine: mines.has(at), near: neighbours(at).filter((other) => mines.has(other)).length }))
}

const isOver = (game: Game) => game.state === "won" || game.state === "lost"

function step(cells: readonly Cell[], from: readonly number[]): Game {
  const next = cells.map((cell) => ({ ...cell }))
  const queue = [...from]
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    const cell = next[at]
    if (!cell || cell.open || cell.flag) continue
    if (cell.mine) return { state: "lost", cells: next, hit: at }
    cell.open = true
    if (cell.near === 0) queue.push(...neighbours(at))
  }
  const won = next.every((cell) => cell.open || cell.mine)
  return { state: won ? "won" : "playing", cells: won ? next.map((cell) => ({ ...cell, flag: cell.mine })) : next }
}

/** Steps on a closed cell. On an open number with all its flags set, steps on the rest around it. */
export function open(game: Game, at: number, random: () => number = Math.random): Game {
  const cell = game.cells[at]
  if (!cell || isOver(game) || cell.flag) return game
  if (!cell.open) return step(game.state === "new" ? layMines(game.cells, at, random) : game.cells, [at])
  const around = neighbours(at)
  const flags = around.filter((other) => game.cells[other]?.flag).length
  return cell.near > 0 && flags === cell.near ? step(game.cells, around) : game
}

export function toggleFlag(game: Game, at: number): Game {
  const cell = game.cells[at]
  if (!cell || isOver(game) || cell.open) return game
  return { ...game, cells: game.cells.map((other, i) => (i === at ? { ...other, flag: !other.flag } : other)) }
}

export const minesLeft = (game: Game) => MINES - game.cells.filter((cell) => cell.flag).length
