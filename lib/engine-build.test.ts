import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { inputsHash } from "../engine/inputs.mjs"

const text = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8")
const built = text("../public/engine/SOURCE.txt")

test("the engine was built from the files that are here now", () => {
  assert.ok(built.includes(inputsHash()), "run: node engine/build.mjs <path to minitui>")
})

test("the prompt and the notices name the commit it was built from", () => {
  const commit = /COMMIT = "(\w{40})"/.exec(text("../engine/build.mjs"))?.[1]
  assert.ok(commit)
  assert.ok(built.includes(commit))
  assert.ok(text("../components/programs/prompt.tsx").includes(commit))
  assert.ok(text("../THIRD_PARTY_NOTICES.md").includes(commit.slice(0, 7)))
})
