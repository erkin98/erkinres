/** Every window there is. Their places are in `app/desk.css`, under the same names. */
export const WINDOW_IDS = [
  "about", "pulls", "pull", "prompt", "projects", "experience", "skills", "blog", "contact", "notepad", "mines", "paint",
  "posts", "post", "not-found",
] as const
export type WindowId = (typeof WINDOW_IDS)[number]

export type Rect = { x: number; y: number; w: number; h: number }

/** An open window. Without a `rect` it is where the stylesheet puts it; it gets one when the visitor moves it. */
export type Win = { id: string; maximised: boolean; minimised: boolean; rect?: Rect }

/** The open windows from back to front. A window that is not in the list is closed. */
export type Desk = readonly Win[]

export const startWith = (ids: readonly string[]): Desk => ids.map((id) => ({ id, maximised: false, minimised: false }))

export const find = (desk: Desk, id: string) => desk.find((win) => win.id === id)

/** The window in use: the frontmost one that is not minimised. */
export const front = (desk: Desk) => desk.findLast((win) => !win.minimised)?.id

const change = (desk: Desk, id: string, with_: Partial<Win>): Desk =>
  desk.map((win) => (win.id === id ? { ...win, ...with_ } : win))

/** Brings a window to the front, opening or restoring it when needed. */
export function show(desk: Desk, id: string): Desk {
  if (front(desk) === id && desk.at(-1)?.id === id) return desk
  const win = find(desk, id) ?? { id, maximised: false, minimised: false }
  return [...desk.filter((other) => other.id !== id), { ...win, minimised: false }]
}

export const close = (desk: Desk, id: string): Desk => desk.filter((win) => win.id !== id)

export const minimise = (desk: Desk, id: string): Desk => change(desk, id, { minimised: true })

export const minimiseAll = (desk: Desk): Desk => desk.map((win) => ({ ...win, minimised: true }))

export const toggleMaximised = (desk: Desk, id: string): Desk =>
  show(change(desk, id, { maximised: !find(desk, id)?.maximised }), id)

export const place = (desk: Desk, id: string, rect: Rect | undefined): Desk => change(desk, id, { rect })

/** Every open window back in view, where the stylesheet puts it. */
export const tidy = (desk: Desk): Desk => startWith(desk.map((win) => win.id))

type Size = { w: number; h: number }
export type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

const SMALLEST: Size = { w: 240, h: 120 }
/** How much of a window always stays on the desk, so that it can be pulled back. */
const GRIP = 80
const TITLE_BAR = 32

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high))

export const move = (from: Rect, dx: number, dy: number, area: Size): Rect => ({
  ...from,
  x: clamp(from.x + dx, GRIP - from.w, area.w - GRIP),
  y: clamp(from.y + dy, 0, Math.max(0, area.h - TITLE_BAR)),
})

/** Pulls one edge or corner. The opposite side stays where it is, at the smallest size too. */
export function resize(from: Rect, edge: Edge, dx: number, dy: number, area: Size): Rect {
  const right = from.x + from.w
  const bottom = from.y + from.h
  const x = edge.includes("w") ? clamp(from.x + dx, 0, right - SMALLEST.w) : from.x
  const y = edge.includes("n") ? clamp(from.y + dy, 0, bottom - SMALLEST.h) : from.y
  const w = edge.includes("w") ? right - x : edge.includes("e") ? clamp(from.w + dx, SMALLEST.w, area.w - x) : from.w
  const h = edge.includes("n") ? bottom - y : edge.includes("s") ? clamp(from.h + dy, SMALLEST.h, area.h - y) : from.h
  return { x, y, w, h }
}
