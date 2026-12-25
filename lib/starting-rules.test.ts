import assert from "node:assert/strict"
import { test } from "node:test"
import { HOME } from "./shell.ts"
import { startingRules } from "./starting-rules.ts"

const rules = startingRules({ [`${HOME}/about.txt`]: "", [`${HOME}/projects/minitui.txt`]: "", [`${HOME}/projects/kishai.txt`]: "" })
const allowed = rules.filter((rule) => rule.effect === "allow")

test("every portfolio file can be read, from home and from its own folder", () => {
  const patterns = allowed.map((rule) => rule.pattern)
  for (const command of ["ls", "cat about.txt", "ls projects", "ls projects/", "cd projects", "cat projects/minitui.txt", "cat kishai.txt"]) {
    assert.ok(patterns.includes(command), command)
  }
  assert.equal(new Set(patterns).size, patterns.length)
})

test("nothing else is allowed, and git push is refused", () => {
  assert.ok(allowed.every((rule) => rule.exact === true))
  assert.deepEqual(allowed.map((rule) => rule.pattern).sort(), [
    "cat about.txt", "cat kishai.txt", "cat minitui.txt", "cat projects/kishai.txt", "cat projects/minitui.txt",
    "cd", "cd ..", "cd projects", "cd projects/", "cd ~", "ls", "ls -la", "ls projects", "ls projects/", "pwd", "whoami",
  ])
  assert.deepEqual(rules.filter((rule) => rule.effect !== "allow"), [{ pattern: "git push", effect: "deny", layer: "project" }])
})
