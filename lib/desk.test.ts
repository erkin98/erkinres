import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { close, find, front, minimise, minimiseAll, move, place, resize, show, startWith, tidy, toggleMaximised, WINDOW_IDS } from "./desk.ts"

const ids = (desk: ReturnType<typeof startWith>) => desk.map((win) => win.id).join()
const area = { w: 1200, h: 700 }
const box = { x: 100, y: 100, w: 400, h: 300 }

test("show opens a closed window, raises an open one and restores a minimised one", () => {
  const desk = startWith(["a", "b"])
  assert.equal(ids(show(desk, "c")), "a,b,c")
  assert.equal(ids(show(desk, "a")), "b,a")
  assert.equal(front(show(minimise(desk, "b"), "b")), "b")
  assert.equal(show(desk, "b"), desk)
})

test("the next window comes to the front when one is minimised or closed", () => {
  const desk = startWith(["a", "b"])
  assert.equal(front(minimise(desk, "b")), "a")
  assert.equal(front(close(desk, "b")), "a")
  assert.equal(front(minimiseAll(desk)), undefined)
})

test("a maximised window is still maximised after minimising, and keeps its place", () => {
  const desk = toggleMaximised(place(startWith(["a", "b"]), "a", box), "a")
  const back = show(minimise(desk, "a"), "a")
  assert.equal(find(back, "a")?.maximised, true)
  assert.deepEqual(find(toggleMaximised(back, "a"), "a"), { id: "a", maximised: false, minimised: false, rect: box })
})

test("tidy forgets moves, sizes and minimising, and opens nothing", () => {
  const desk = minimiseAll(toggleMaximised(place(startWith(["a", "b"]), "a", box), "b"))
  assert.deepEqual(tidy(desk), startWith(["a", "b"]))
})

test("a moved window can always be reached again", () => {
  assert.deepEqual(move(box, -9999, -9999, area), { ...box, x: -320, y: 0 })
  assert.deepEqual(move(box, 9999, 9999, area), { ...box, x: 1120, y: 668 })
})

test("each edge moves alone, and the far side stays put at the smallest size", () => {
  assert.deepEqual(resize(box, "e", 50, 50, area), { ...box, w: 450 })
  assert.deepEqual(resize(box, "nw", 20, 30, area), { x: 120, y: 130, w: 380, h: 270 })
  assert.deepEqual(resize(box, "nw", 9999, 9999, area), { x: 260, y: 280, w: 240, h: 120 })
  assert.deepEqual(resize(box, "se", 9999, 9999, area), { ...box, w: 1100, h: 600 })
})

test("every window that the stylesheets place or hide is a real one", () => {
  const css = ["desk.css", "globals.css", "print.css"].map((name) => readFileSync(new URL(`../app/${name}`, import.meta.url), "utf8")).join("\n")
  const named = [...css.matchAll(/^[^:;{}]*#[a-z].*[{,]$/gm)].flatMap(([line]) => [...line.matchAll(/#([a-z][a-z-]*)/g)].map((match) => match[1]))
  assert.ok(named.includes("prompt"))
  assert.deepEqual(named.filter((id) => !WINDOW_IDS.some((known) => known === id)), [])
})
