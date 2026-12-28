import { expect, type Locator, type Page, test } from "@playwright/test"
import { shortcut, visit, win } from "./desk.ts"

const contents = (page: Page) => win(page, "blog").getByRole("navigation", { name: "Posts" })
const text = (page: Page) => win(page, "blog").getByRole("region")
/** The newest post's second section, whatever it is called. */
const section = (page: Page) => contents(page).getByRole("link").nth(2)
const heading = (page: Page) => text(page).locator("article:not([hidden]) .prose h4").nth(1)

test("the newest post is open at the start, and nothing else goes away while reading", async ({ page }) => {
  await visit(page)
  const name = await contents(page).getByRole("link").first().innerText()
  await expect(text(page).getByRole("heading", { level: 3 })).toHaveText(name)
  await expect(text(page).getByRole("heading", { level: 3 })).toBeInViewport({ ratio: 1 })
  await section(page).click()
  await expect(heading(page)).toBeInViewport({ ratio: 1 })
  await expect(section(page)).toHaveAttribute("aria-current", "true")
  await expect(text(page)).toBeFocused()
  for (const id of ["about", "pulls", "blog"] as const) await expect(win(page, id)).toBeVisible()
  expect(await page.evaluate(() => [scrollY, document.querySelector(".desk")?.scrollTop, document.querySelector("#blog .wb")?.scrollTop])).toEqual([0, 0, 0])
})

test("every link in the contents leads to its own place", async ({ page }) => {
  await visit(page)
  const follow = async (address: string) => {
    await contents(page).locator(`a[href="${address}"]`).click()
    await expect(contents(page).locator("[aria-current]")).toHaveAttribute("href", address)
    await expect(page.locator(address)).toBeInViewport()
  }
  const addresses = (links: Locator) => links.evaluateAll((all) => all.map((link) => link.getAttribute("href") ?? ""))
  // Only the chosen post shows its sections.
  for (const post of await addresses(contents(page).locator(":scope > ul > li > a"))) {
    await follow(post)
    for (const part of await addresses(contents(page).locator("ul ul a"))) await follow(part)
  }
})

test("a section has an address, also when the Blog window is closed, and Back returns", async ({ page }) => {
  await visit(page)
  await section(page).click()
  const address = page.url()
  expect(address).toContain("#post-")
  await contents(page).getByRole("link").first().click()
  await page.goBack()
  await expect(section(page)).toHaveAttribute("aria-current", "true")
  await expect(heading(page)).toBeInViewport({ ratio: 1 })
  await page.getByRole("button", { name: "Close Blog" }).click()
  await shortcut(page, "About").click()
  await page.goBack()
  await expect(win(page, "blog")).toHaveAttribute("data-active")
  await page.goto("about:blank")
  await page.goto(address)
  await expect(heading(page)).toBeInViewport({ ratio: 1 })
})

test("the contents can be hidden and shown again", async ({ page }) => {
  await visit(page)
  const width = async () => (await text(page).boundingBox())?.width ?? 0
  const before = await width()
  await page.getByRole("button", { name: "Hide contents" }).click()
  await expect(contents(page)).toBeHidden()
  expect(await width()).toBeGreaterThan(before + 100)
  await page.getByRole("button", { name: "Show contents" }).click()
  await expect(contents(page)).toBeVisible()
})

test("the post opens in a new tab as a page of its own", async ({ page }) => {
  await visit(page)
  const name = await contents(page).getByRole("link").first().innerText()
  const opened = page.waitForEvent("popup")
  await win(page, "blog").getByRole("link", { name: "Open in a new tab" }).click()
  const post = await opened
  await expect(post).toHaveURL(/\/blog\/./)
  await expect(post.getByRole("heading", { level: 1 })).toHaveText(name)
})

test("selected text stays selected when a window changes", async ({ page }) => {
  await visit(page)
  await text(page).locator(".prose p").first().evaluate((p) => getSelection()?.selectAllChildren(p))
  await page.getByRole("button", { name: "Maximise Blog" }).click()
  await expect(win(page, "blog")).toHaveAttribute("data-maximised")
  expect(await page.evaluate(() => String(getSelection()).length)).toBeGreaterThan(50)
})

test("zooming in keeps what is being read, and zooming out brings the desktop back", async ({ page }) => {
  await visit(page, "/#notepad")
  await page.getByRole("textbox", { name: "Note" }).fill("not saved yet")
  await shortcut(page, "Blog").click()
  await section(page).click()
  await page.setViewportSize({ width: 1000, height: 560 })
  await expect(heading(page)).toBeInViewport({ ratio: 1 })
  await expect(win(page, "blog").getByRole("table", { name: "Blog posts" })).toBeHidden()
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(win(page, "blog")).toHaveAttribute("data-active")
  await expect(page.getByRole("textbox", { name: "Note" })).toHaveValue("not saved yet")
})

test("a small screen shows the list, unless the address names a section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page)
  await expect(win(page, "blog").getByRole("table", { name: "Blog posts" })).toBeVisible()
  await expect(text(page)).toBeHidden()
  const id = await win(page, "blog").locator("[id^=post-]").nth(1).getAttribute("id")
  await page.goto("about:blank")
  await visit(page, `/#${id}`)
  await expect(page.locator(`#${id}`)).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
