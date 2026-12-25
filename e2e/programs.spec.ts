import { expect, type Page, test } from "@playwright/test"
import { box, shortcut, visit, win } from "./desk.ts"

const note = (page: Page) => page.getByRole("textbox", { name: "Note" })
const ask = (page: Page, name: string) => page.locator(".askbar").getByRole("button", { name, exact: true }).click()

async function file(page: Page, ...path: string[]) {
  await page.getByRole("button", { name: "File" }).click()
  for (const name of path) await page.getByRole("menuitem", { name, exact: true }).click()
}

async function saveAs(page: Page, name: string, text: string) {
  await note(page).fill(text)
  await file(page, "Save as…")
  await page.getByRole("textbox", { name: "Name" }).fill(name)
  await page.keyboard.press("Enter")
}

async function start(page: Page, program: string) {
  await page.getByRole("button", { name: "Start", exact: true }).click()
  await page.getByRole("menuitem", { name: "Programs" }).click()
  await page.getByRole("menuitem", { name: program }).click()
}

test.describe("Notepad", () => {
  test("keeps several notes, and deletes only the one that is open", async ({ page }) => {
    await visit(page, "/#notepad")
    await saveAs(page, "a.txt", "A")
    await saveAs(page, "b.txt", "B")
    await page.reload()
    await file(page, "Open", "a.txt")
    await expect(note(page)).toHaveValue("A")
    await file(page, "Delete")
    await ask(page, "Delete")
    await file(page, "Open", "b.txt")
    await expect(note(page)).toHaveValue("B")
  })

  test("asks before it drops changes or replaces a note", async ({ page }) => {
    await visit(page, "/#notepad")
    await saveAs(page, "a.txt", "A")
    await note(page).fill("changed")
    await file(page, "New")
    await ask(page, "Cancel")
    await expect(note(page)).toHaveValue("changed")
    await file(page, "New")
    await ask(page, "Discard")
    await expect(note(page)).toHaveValue("")
    await saveAs(page, "a.txt", "other")
    await expect(page.locator(".askbar")).toContainText("already a note called a.txt")
    await ask(page, "Keep it")
    await expect(note(page)).toHaveValue("other")
  })

  test("two tabs keep each other's notes", async ({ page, context }) => {
    const other = await context.newPage()
    await visit(page, "/#notepad")
    await visit(other, "/#notepad")
    await saveAs(page, "a.txt", "A")
    await saveAs(other, "b.txt", "B")
    await file(other, "Open", "a.txt")
    await expect(note(other)).toHaveValue("A")
  })

  test("the site stands where the browser blocks storage", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("denied", "SecurityError")
        },
      }),
    )
    await visit(page, "/#notepad")
    await expect(win(page, "about")).toBeVisible()
    await saveAs(page, "a.txt", "A")
    await expect(win(page, "notepad")).toContainText("This browser blocked the change")
    await expect(note(page)).toHaveValue("A")
  })
})

test.describe("pull requests", () => {
  test("open in a window with their change", async ({ page }) => {
    await visit(page)
    await win(page, "pulls").getByRole("link", { name: /select-all/ }).click()
    const pull = win(page, "pull")
    await expect(pull).toBeFocused()
    await expect(pull.locator("ins")).toHaveCount(15)
    await expect(pull.locator("del")).toHaveCount(4)
    await expect(pull.getByRole("link", { name: "Open on GitHub" })).toHaveAttribute("href", "https://github.com/jupyterlab/jupyterlab/pull/16026")
    const code = pull.getByRole("region", { name: "Changed code" })
    await code.evaluate((element) => element.scrollTo(0, 200))
    await win(page, "pulls").getByRole("link", { name: /error handling/ }).click()
    await expect(pull.locator("ins")).toHaveCount(30)
    expect(await code.evaluate((element) => element.scrollTop)).toBe(0)
  })

  test("say so when the code is not here, or cannot be loaded", async ({ page }) => {
    await page.route("**/files.json", (route) => route.abort())
    await visit(page)
    const link = win(page, "pulls").getByRole("link", { name: /pycrdt/ })
    await link.click()
    await expect(win(page, "pull")).toContainText("could not be loaded")
    await page.unroute("**/files.json")
    await link.click()
    await expect(win(page, "pull").locator("ins")).toHaveCount(1)
    await win(page, "pulls").getByRole("link", { name: /Hardened/ }).click()
    await expect(win(page, "pull")).toContainText("This change has 995 lines")
  })
})

test("Minesweeper opens ground, counts flags and works with the keyboard", async ({ page }) => {
  await visit(page)
  await start(page, "Minesweeper")
  const cells = page.getByRole("gridcell")
  await cells.nth(40).click()
  await expect(cells.nth(40)).toHaveAccessibleName(/empty$/)
  const closed = page.getByRole("gridcell", { name: /closed$/ }).first()
  const name = await closed.getAttribute("aria-label")
  const cell = page.getByRole("gridcell", { name: name?.replace(/, closed$/, "") })
  await cell.click({ button: "right" })
  await expect(cell).toHaveAccessibleName(/flag$/)
  await expect(win(page, "mines").locator("output")).toHaveText("009")
  await cell.focus()
  await page.keyboard.press("f")
  await expect(cell).toHaveAccessibleName(/closed$/)
})

test("Paint draws where the pointer is, also on a large screen, and undoes", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await visit(page)
  await start(page, "Paint")
  const paper = win(page, "paint").locator("canvas")
  const pixel = () =>
    paper.evaluate((canvas: HTMLCanvasElement) => [...(canvas.getContext("2d")?.getImageData(400, 250, 1, 1).data ?? [])].slice(0, 3).join())
  await expect.poll(pixel).toBe("255,255,255")
  await page.getByRole("button", { name: "Brush" }).click()
  const { x, y, width, height } = await box(paper)
  await page.mouse.click(x + (400.5 * width) / 480, y + (250.5 * height) / 300)
  await expect.poll(pixel).toBe("0,0,0")
  await page.getByRole("button", { name: "Undo" }).click()
  await expect.poll(pixel).toBe("255,255,255")
})

test("a program that cannot be downloaded fails in its own window", async ({ page }) => {
  await visit(page)
  await page.route("**/*.js", (route) => route.abort())
  await start(page, "Paint")
  await expect(win(page, "paint")).toContainText("could not be loaded")
  await expect(win(page, "about")).toBeVisible()
  await expect(shortcut(page, "About")).toBeVisible()
})
