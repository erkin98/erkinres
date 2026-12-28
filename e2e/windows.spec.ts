import { expect, test } from "@playwright/test"
import { box, pull, shortcut, visit, win } from "./desk.ts"

test.beforeEach(({ page }) => visit(page))

for (const [width, height] of [[1200, 580], [1280, 720], [1920, 1080]] as const) {
  test(`three windows open side by side at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await expect(win(page, "about")).toHaveAttribute("data-active")
    const boxes = await Promise.all((["about", "pulls", "blog"] as const).map((id) => box(win(page, id))))
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) {
        const apart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
        expect(apart, "no window covers another").toBe(true)
      }
    }
    await expect(page.getByRole("link", { name: /^Email/ })).toBeInViewport({ ratio: 1 })
    await expect(win(page, "pulls").locator("tbody tr").last(), "all pull requests without scrolling").toBeInViewport({ ratio: 0.9 })
    await expect(win(page, "blog").getByRole("heading", { level: 3 })).toBeInViewport({ ratio: 1 })
    await expect(win(page, "prompt")).toBeHidden()
  })
}

test("the title bar moves a window, and Tidy puts it back", async ({ page }) => {
  const about = win(page, "about")
  const before = await box(about)
  await pull(page, about.locator(".tb"), { x: 90, y: 60 })
  await expect.poll(() => box(about)).toEqual({ ...before, x: before.x + 90, y: before.y + 60 })
  await page.locator(".icons").click({ button: "right", position: { x: 40, y: 660 } })
  await page.getByRole("menuitem", { name: "Tidy windows" }).click()
  await expect.poll(() => box(about)).toEqual(before)
})

test("the edges resize a window down to a smallest size", async ({ page }) => {
  const pulls = win(page, "pulls")
  const before = await box(pulls)
  await pull(page, pulls.locator(".edge-se"), { x: -100, y: 40 }, { x: 5, y: 5 })
  await expect.poll(() => box(pulls)).toEqual({ ...before, width: before.width - 100, height: before.height + 40 })
  await pull(page, pulls.locator(".edge-se"), { x: -900, y: -500 }, { x: 5, y: 5 })
  await expect.poll(() => box(pulls)).toMatchObject({ width: 240, height: 120 })
})

for (const [item, state] of [["Minimise", "data-minimised"], ["Maximise", "data-maximised"], ["Close", "data-closed"]] as const) {
  test(`${item} works from the window menu, with the mouse`, async ({ page }) => {
    await page.getByRole("button", { name: "About window menu" }).click()
    await page.getByRole("menuitem", { name: item }).click()
    await expect(win(page, "about")).toHaveAttribute(state)
  })
}

test("a window moves with the arrow keys, and Escape undoes it", async ({ page }) => {
  const about = win(page, "about")
  const before = await box(about)
  await page.getByRole("button", { name: "About window menu" }).click()
  await page.getByRole("menuitem", { name: "Move with arrow keys" }).click()
  await expect(about.getByRole("status")).toHaveText(/Arrow keys move/)
  await expect(about).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  await expect.poll(() => box(about)).toEqual({ ...before, x: before.x + 16, y: before.y + 16 })
  await page.keyboard.press("Escape")
  await expect.poll(() => box(about)).toEqual(before)
})

test("the title bar buttons and the task bar", async ({ page }) => {
  const about = win(page, "about")
  const task = page.getByRole("navigation", { name: "Open windows" }).getByRole("button", { name: /^About/ })
  const before = await box(about)
  await page.getByRole("button", { name: "Minimise About" }).click()
  await expect(about).toBeHidden()
  await task.click()
  await expect(about).toBeVisible()
  await page.getByRole("button", { name: "Maximise About" }).click()
  await expect.poll(async () => (await box(about)).width).toBe(1280)
  await page.getByRole("button", { name: "Restore About" }).click()
  await expect.poll(() => box(about)).toEqual(before)
  await page.getByRole("button", { name: "Close About" }).click()
  await expect(about).toBeHidden()
  await expect(task).toHaveCount(0)
  await expect(page.locator(":focus")).toHaveAttribute("data-window")
})

test("a double click on the title bar maximises, and restores", async ({ page }) => {
  const about = win(page, "about")
  await about.locator(".tt").dblclick()
  await expect(about).toHaveAttribute("data-maximised")
  await about.locator(".tt").dblclick()
  await expect(about).not.toHaveAttribute("data-maximised")
})

test("every shortcut opens its window with the focus in it, and no other window goes away", async ({ page }) => {
  const shortcuts = page.getByRole("navigation", { name: "Desktop" }).getByRole("link")
  const tasks = page.getByRole("navigation", { name: "Open windows" }).getByRole("button")
  await expect(shortcuts).toHaveCount(9)
  let open = await tasks.count()
  for (const one of await shortcuts.all()) {
    const id = (await one.getAttribute("href"))?.replace("#", "")
    await one.click()
    await expect(page.locator(`#${id}`)).toHaveAttribute("data-active")
    await expect(page.locator(`#${id}:focus, #${id} :focus`)).toHaveCount(1)
    expect(await tasks.count()).toBeGreaterThanOrEqual(open)
    open = await tasks.count()
  }
  await expect(tasks).toHaveCount(9)
  await expect(page).toHaveURL(/\/#notepad$/)
})

test("no link on the desktop leads away from it", async ({ page }) => {
  await win(page, "notepad").evaluate((element) => ((element as HTMLElement).dataset.same = "yes"))
  // Windows that are closed count too, but not the list of posts, which is only for small screens. The contents of the
  // Blog window change with every click and have a test of their own.
  const links = page.locator("#main a[href]:not(.book + .sunk a, #contents a), .icons a[href]")
  for (const link of await links.all()) {
    if ((await link.getAttribute("target")) === "_blank" || (await link.getAttribute("href"))?.startsWith("mailto:")) continue
    await link.dispatchEvent("click")
  }
  await expect(win(page, "notepad")).toHaveAttribute("data-same", "yes")
  for (const id of ["about", "pulls", "blog"] as const) await expect(win(page, id)).not.toHaveAttribute("data-closed")
})

test("text keeps its distance from the edge of the box it is in", async ({ page }) => {
  for (const name of ["Command prompt", "Projects", "Experience", "Skills", "Contact"]) await shortcut(page, name).click()
  for (const id of ["about", "pulls", "prompt", "blog", "projects", "experience", "skills", "contact"] as const) {
    const inset = await win(page, id).locator(".wb").evaluate((body) => {
      const texts = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
      const insets: number[] = []
      while (texts.nextNode()) {
        // Only for screen readers, so it has no place on the screen.
        if (texts.currentNode.parentElement?.closest(".sr-only")) continue
        const range = document.createRange()
        range.selectNodeContents(texts.currentNode)
        const [first] = range.getClientRects()
        const edge = texts.currentNode.parentElement?.closest(".sunk, .wb")
        if (first && first.width > 2 && edge && texts.currentNode.textContent?.trim()) insets.push(first.left - edge.getBoundingClientRect().left)
      }
      return Math.min(...insets)
    })
    expect(inset, id).toBeGreaterThanOrEqual(8)
  }
})

test("the Start menu opens windows with the mouse and the keyboard", async ({ page }) => {
  const start = page.getByRole("button", { name: "Start", exact: true })
  await start.click()
  await page.getByRole("menuitem", { name: "Skills" }).click()
  await expect(win(page, "skills")).toBeFocused()
  await start.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: "About" })).toBeFocused()
  await page.keyboard.press("p")
  await expect(page.getByRole("menuitem", { name: "Pull requests" })).toBeFocused()
  await page.keyboard.press("p")
  await expect(page.getByRole("menuitem", { name: "Projects" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(win(page, "projects")).toBeFocused()
})

test("Escape in a submenu closes only the submenu", async ({ page }) => {
  await page.getByRole("button", { name: "Start", exact: true }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: "About" })).toBeFocused()
  await page.keyboard.press("l")
  await expect(page.getByRole("menuitem", { name: "Links" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("menuitem", { name: "GitHub" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menuitem", { name: "LinkedIn" })).toBeHidden()
  await expect(page.getByRole("menuitem", { name: "Links" })).toBeFocused()
})

test("Minimise all leaves the focus on Start", async ({ page }) => {
  await page.getByRole("button", { name: "Start", exact: true }).click()
  await page.getByRole("menuitem", { name: "Minimise all windows" }).click()
  await expect(page.locator(".win:visible")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Start", exact: true })).toBeFocused()
})

test("an address opens its window, and Back returns to the one before", async ({ page }) => {
  await page.goto("/#skills")
  await expect(win(page, "skills")).toBeFocused()
  await shortcut(page, "Contact").click()
  await expect(page).toHaveURL(/#contact$/)
  await page.goBack()
  await expect(win(page, "skills")).toHaveAttribute("data-active")
})

test("opening a window takes the focus once, not again a moment later", async ({ page }) => {
  const end = await page.evaluate(async () => {
    document.querySelector<HTMLElement>('.shortcut[href="#notepad"]')?.click()
    document.querySelector<HTMLElement>("#notepad .menubtn")?.focus()
    await new Promise((done) => setTimeout(done, 300))
    return document.activeElement?.textContent
  })
  expect(end).toBe("File")
})

test("a folder shows its project", async ({ page }) => {
  await shortcut(page, "Projects").click()
  await page.getByRole("button", { name: "Datanout" }).click()
  await expect(page.getByRole("heading", { name: "Datanout" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "minitui", exact: true })).toBeHidden()
})
