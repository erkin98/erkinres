import { expect, type Locator, type Page } from "@playwright/test"
import type { WindowId } from "../lib/desk.ts"

export const win = (page: Page, id: WindowId) => page.locator(`#${id}`)

export const shortcut = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Desktop" }).getByRole("link", { name, exact: true })

/** Opens a page and waits until React runs it. */
export async function visit(page: Page, path = "/") {
  await page.goto(path)
  await expect(page.locator("#start, #command").first()).toBeEnabled()
}

export async function box(locator: Locator) {
  const found = await locator.boundingBox()
  if (!found) throw new Error("not on screen")
  return { x: Math.round(found.x), y: Math.round(found.y), width: Math.round(found.width), height: Math.round(found.height) }
}

/** Presses at a point of an element, moves by some pixels and lets go. */
export async function pull(page: Page, handle: Locator, by: { x: number; y: number }, at = { x: 100, y: 10 }) {
  const { x, y } = await box(handle)
  await page.mouse.move(x + at.x, y + at.y)
  await page.mouse.down()
  await page.mouse.move(x + at.x + by.x, y + at.y + by.y, { steps: 4 })
  await page.mouse.up()
}
