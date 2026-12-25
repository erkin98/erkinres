import assert from "node:assert/strict"
import { test } from "node:test"
import { type Game, MINES, minesLeft, neighbours, newGame, open, SIDE, toggleFlag } from "./mines.ts"

/** Repeatable chance. */
function chance(seed: number) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}
const count = (game: Game, what: "mine" | "open" | "flag") => game.cells.filter((cell) => cell[what]).length

test("corners, edges and the middle have 3, 5 and 8 neighbours", () => {
  assert.deepEqual([0, 4, 40, 80].map((at) => neighbours(at).length), [3, 5, 8, 3])
  assert.deepEqual(neighbours(SIDE - 1), [SIDE - 2, 2 * SIDE - 2, 2 * SIDE - 1])
})

test("the first step is always safe and opens some ground, in 500 games", () => {
  for (let seed = 1; seed <= 500; seed++) {
    const at = seed % 81
    const game = open(newGame(), at, chance(seed))
    assert.equal(count(game, "mine"), MINES)
    assert.notEqual(game.state, "lost")
    assert.equal(game.cells[at]?.near, 0)
    assert.ok(count(game, "open") >= 4)
    // Nothing next to an open empty cell stays closed
    game.cells.forEach((cell, i) => cell.open && cell.near === 0 && neighbours(i).forEach((n) => assert.ok(game.cells[n]?.open)))
  }
})

test("opening every safe cell wins and flags the mines; a mine loses", () => {
  const start = open(newGame(), 40, chance(7))
  const won = start.cells.reduce((game, cell, at) => (cell.mine ? game : game.cells[at]?.open ? game : open(game, at)), start)
  assert.equal(won.state, "won")
  assert.equal(minesLeft(won), 0)
  const mine = start.cells.findIndex((cell) => cell.mine)
  const lost = open(start, mine)
  assert.deepEqual([lost.state, lost.hit], ["lost", mine])
  assert.equal(open(lost, 0), lost)
  assert.equal(toggleFlag(won, 0), won)
})

test("a flag protects its cell, and flags from before the first step stay", () => {
  const flagged = toggleFlag(newGame(), 0)
  assert.equal(open(flagged, 0), flagged)
  assert.equal(open(flagged, 80, chance(3)).cells[0]?.flag, true)
  assert.equal(count(toggleFlag(flagged, 0), "flag"), 0)
})

test("a number opens its surroundings only with the right number of flags, and a wrong flag loses", () => {
  const game = open(newGame(), 40, chance(11))
  const at = game.cells.findIndex((cell, i) => cell.open && cell.near === 1 && neighbours(i).filter((n) => !game.cells[n]?.open).length > 1)
  assert.ok(at >= 0)
  assert.equal(open(game, at), game)
  const closed = neighbours(at).filter((n) => !game.cells[n]?.open)
  const mine = closed.find((n) => game.cells[n]?.mine) ?? -1
  const safe = closed.find((n) => !game.cells[n]?.mine) ?? -1
  assert.notEqual(open(toggleFlag(game, mine), at).state, "lost")
  assert.ok(open(toggleFlag(game, mine), at).cells[safe]?.open)
  assert.equal(open(toggleFlag(game, safe), at).state, "lost")
})

test("a flag goes only on closed ground, and too many of them count below zero", () => {
  const started = open(newGame(), 40, chance(1))
  assert.equal(toggleFlag(started, 40), started)
  const flagged = Array.from({ length: MINES + 2 }, (_, at) => at).reduce(toggleFlag, newGame())
  assert.equal(minesLeft(flagged), -2)
})
