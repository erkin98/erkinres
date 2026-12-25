import { expect, test } from "@playwright/test"
import { visit, win } from "./desk.ts"

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true })

  test("the page says who it is about before any scrolling", async ({ page }) => {
    await visit(page)
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole("link", { name: /^Email/ })).toBeInViewport({ ratio: 1 })
    await expect(page.locator(".taskbar")).toBeHidden()
    await expect(win(page, "notepad")).toBeHidden()
  })

  test("the menu leads to each part", async ({ page }) => {
    await visit(page)
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Contact" }).click()
    await expect(win(page, "contact")).toBeInViewport()
  })

  test("a touch on a title bar does not move the page", async ({ page }) => {
    await visit(page)
    const bar = win(page, "projects").locator(".tb")
    await bar.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 60))
    const before = await page.evaluate(() => scrollY)
    await bar.click()
    await bar.dblclick()
    expect(await page.evaluate(() => scrollY)).toBe(before)
    await expect(page.locator("[data-maximised]")).toHaveCount(0)
  })

  test("the prompt's answer is in view", async ({ page }) => {
    await visit(page, "/#prompt")
    for (const name of ["ls", "cat about.txt", "rm -rf ~"]) {
      await page.getByRole("button", { name, exact: true }).click()
      await expect(page.getByRole("log").getByRole("listitem").last()).toContainText(/Allowed|Refused/)
    }
    await expect(page.locator(".refused")).toBeInViewport({ ratio: 1 })
  })

  test("a pull request opens GitHub in a new tab", async ({ page, context }) => {
    await context.route("https://github.com/**", (route) => route.fulfill({ body: "GitHub" }))
    await visit(page)
    const opened = page.waitForEvent("popup")
    await page.getByRole("link", { name: /pycrdt/ }).click()
    await expect(await opened).toHaveURL("https://github.com/jupyterlab/jupyter-chat/pull/385")
    await expect(win(page, "pulls")).toBeVisible()
  })
})

for (const width of [320, 390, 768, 1024]) {
  test(`nothing sticks out sideways at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await visit(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("everything is there except what needs it", async ({ page }) => {
    await page.goto("/")
    for (const id of ["about", "pulls", "projects", "experience", "skills", "blog", "contact"] as const) await expect(win(page, id)).toBeVisible()
    for (const id of ["prompt", "notepad"] as const) await expect(win(page, id)).toBeHidden()
    await page.getByRole("link", { name: "Datanout" }).first().click()
    await expect(page.getByRole("heading", { name: "Datanout" })).toBeVisible()
  })
})

test("prints the whole portfolio, whatever is open", async ({ page }) => {
  await visit(page, "/#notepad")
  await page.getByRole("button", { name: "Close Pull requests" }).click()
  await page.emulateMedia({ media: "print" })
  for (const id of ["about", "pulls", "projects", "experience", "skills", "blog", "contact"] as const) await expect(win(page, id)).toBeVisible()
  for (const id of ["prompt", "notepad"] as const) await expect(win(page, id)).toBeHidden()
  await expect(win(page, "projects").locator("article:visible")).toHaveCount(5)
  await expect(win(page, "experience").locator("li:visible")).toHaveCount(9)
  await expect(win(page, "about").getByText(/Email .+@/)).toBeVisible()
  const address = win(page, "about").getByRole("link", { name: "GitHub" }).evaluate((link) => getComputedStyle(link, "::after").content)
  expect(await address).toMatch(/github\.com|attr\(href\)/)
})

test("on the desktop the blog is read in a window, and the others stay", async ({ page }) => {
  await visit(page, "/#notepad")
  await page.getByRole("textbox", { name: "Note" }).fill("not saved yet")
  const title = win(page, "blog").getByRole("heading", { level: 3 }).getByRole("link")
  const name = await title.innerText()
  await title.click()
  const post = win(page, "post")
  await expect(post).toBeFocused()
  await expect(post.getByRole("heading", { level: 1 })).toHaveText(name)
  await post.getByRole("link", { name: "All posts" }).click()
  await expect(post.getByRole("heading", { level: 1 })).toHaveText("Blog")
  await post.getByRole("link", { name }).click()
  await expect(post.getByRole("heading", { level: 1 })).toHaveText(name)
  await expect(post.getByRole("link", { name: "Open in a new tab" })).toHaveAttribute("href", /^\/blog\/./)
  await post.getByRole("link", { name: "Erkin Qarayev" }).click()
  await expect(win(page, "about")).toBeFocused()
  await expect(page.getByRole("textbox", { name: "Note" })).toHaveValue("not saved yet")
})

test("a page of the blog that cannot be loaded says so", async ({ page }) => {
  await visit(page)
  await page.route("**/blog", (route) => route.abort())
  await win(page, "blog").getByRole("link", { name: "All posts" }).click()
  await expect(win(page, "post")).toContainText("could not be loaded here")
})

test("the blog's own pages: from the newest post to all of them", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await visit(page)
  const title = win(page, "blog").getByRole("heading", { level: 3 }).getByRole("link")
  const name = await title.innerText()
  await title.click()
  await expect(page).toHaveURL(/\/blog\/./)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name)
  await expect(page.getByRole("article")).toContainText("Erkin Qarayev")
  await expect(page.getByText("Draft", { exact: true })).toHaveCount(0)
  await page.getByRole("link", { name: "All posts" }).click()
  await expect(page.getByRole("heading", { level: 2, name })).toBeVisible()
})

for (const path of ["/", "/blog/tuple-that-turned-into-none"]) {
  test(`links to other sites open a new tab, and links within this one do not: ${path}`, async ({ page }) => {
    await visit(page, path)
    const links = await page.locator("a[href]").evaluateAll((all) =>
      all.map((link) => ({ href: link.getAttribute("href") ?? "", newTab: link.getAttribute("target") === "_blank" })),
    )
    const outside = ({ href }: { href: string }) => /^https?:/.test(href)
    expect(links.filter(outside).length).toBeGreaterThan(1)
    expect(links.filter((link) => outside(link) !== link.newTab)).toEqual([])
  })
}

test("the Start menu opens GitHub in a new tab", async ({ page, context }) => {
  await context.route("https://github.com/**", (route) => route.fulfill({ body: "GitHub" }))
  await visit(page)
  await page.getByRole("button", { name: "Start", exact: true }).click()
  await page.getByRole("menuitem", { name: "Links" }).click()
  const opened = page.waitForEvent("popup")
  await page.getByRole("menuitem", { name: "GitHub" }).click()
  await expect(await opened).toHaveURL("https://github.com/erkin98")
  await expect(win(page, "about")).toBeVisible()
})

test("a wrong address says so and leads home", async ({ page }) => {
  const response = await page.goto("/nope")
  expect(response?.status()).toBe(404)
  await page.getByRole("link", { name: "Go to the home page" }).click()
  await expect(win(page, "about")).toBeVisible()
})
