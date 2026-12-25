import assert from "node:assert/strict"
import { test } from "node:test"
import { fill, line, rectangle } from "./paint.ts"

const image = (rows: string[]) => {
  const width = rows[0]?.length ?? 0
  const data = new Uint8ClampedArray(rows.join("").split("").flatMap((c) => (c === "#" ? [0, 0, 0, 255] : [255, 255, 255, 255])))
  return { data, width, height: rows.length }
}
const show = ({ data, width, height }: ReturnType<typeof image>) =>
  Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => (data[(y * width + x) * 4] === 0 ? "#" : data[(y * width + x) * 4 + 1] === 0 ? "r" : ".")).join(""),
  )

test("a line has no gaps, in any direction, and a point is one pixel", () => {
  for (const to of [{ x: 9, y: 3 }, { x: -4, y: 7 }, { x: 0, y: -5 }, { x: -6, y: -6 }]) {
    const points = line({ x: 0, y: 0 }, to)
    assert.deepEqual([points[0], points.at(-1)], [{ x: 0, y: 0 }, to])
    points.slice(1).forEach((p, i) => assert.ok(Math.abs(p.x - (points[i]?.x ?? 99)) <= 1 && Math.abs(p.y - (points[i]?.y ?? 99)) <= 1))
  }
  assert.deepEqual(line({ x: 2, y: 2 }, { x: 2, y: 2 }), [{ x: 2, y: 2 }])
})

test("fill stops at a drawn border, at diagonals and at the edges of the picture", () => {
  const picture = image([".....", ".###.", ".#.#.", ".###.", "....."])
  fill(picture, { x: 2, y: 2 }, [255, 0, 0])
  assert.deepEqual(show(picture), [".....", ".###.", ".#r#.", ".###.", "....."])
  fill(picture, { x: 0, y: 0 }, [255, 0, 0])
  assert.deepEqual(show(picture), ["rrrrr", "r###r", "r#r#r", "r###r", "rrrrr"])
  const diagonal = image(["..#", ".#.", "#.."])
  fill(diagonal, { x: 0, y: 0 }, [255, 0, 0])
  assert.deepEqual(show(diagonal), ["rr#", "r#.", "#.."])
})

test("filling with the same colour, or outside, changes nothing", () => {
  const picture = image(["..", ".."])
  fill(picture, { x: 0, y: 0 }, [255, 255, 255])
  fill(picture, { x: 5, y: 0 }, [255, 0, 0])
  assert.deepEqual(show(picture), ["..", ".."])
})

test("a rectangle is closed, whichever corner it starts from", () => {
  const set = (points: { x: number; y: number }[]) => [...new Set(points.map(({ x, y }) => `${x},${y}`))].sort().join(" ")
  assert.equal(set(rectangle({ x: 0, y: 0 }, { x: 2, y: 2 })), set(rectangle({ x: 2, y: 2 }, { x: 0, y: 0 })))
  assert.equal(set(rectangle({ x: 0, y: 0 }, { x: 2, y: 2 })).split(" ").length, 8)
})

test("a fill does not leak around the edge of the picture", () => {
  const split = image(["..#..", "..#.."])
  fill(split, { x: 4, y: 0 }, [255, 0, 0])
  assert.deepEqual(show(split), ["..#rr", "..#rr"])
})
