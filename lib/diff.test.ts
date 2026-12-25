import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { diffName, PULL_REQUESTS } from "./content.ts"
import { parseDiff } from "./diff.ts"

const folder = new URL("../content/", import.meta.url)

test("every saved diff has the files and lines that GitHub reports", () => {
  const saved = readdirSync(new URL("pull-requests", folder)).map((name) => `pull-requests/${name}`)
  assert.ok(saved.length > 0)
  for (const name of saved) {
    const pr = PULL_REQUESTS.find((one) => diffName(one) === name)
    assert.ok(pr, `${name} belongs to a pull request`)
    const files = parseDiff(readFileSync(new URL(name, folder), "utf8"))
    const sum = (key: "added" | "removed") => files.reduce((total, file) => total + file[key], 0)
    assert.deepEqual([files.length, sum("added"), sum("removed")], [pr.files, pr.added, pr.removed], name)
    assert.ok(files.every(({ path }) => /^[\w./-]+\.\w+$/.test(path)), name)
  }
})

test("code that looks like a diff's own lines is still code", () => {
  const [file, ...others] = parseDiff("Words first\n\ndiff --git a/x.sql b/x.sql\n--- a/x.sql\n+++ b/x.sql\n@@ -1,2 +1,2 @@\n--- old comment\n+++ counter\n diff --git a b\n")
  assert.equal(others.length, 0)
  assert.deepEqual([file?.path, file?.added, file?.removed], ["x.sql", 1, 1])
})

test("a removed file keeps its name, and no diff gives no files", () => {
  assert.equal(parseDiff("diff --git a/x b/x\n--- a/x\n+++ /dev/null\n@@ -1 +0,0 @@\n-a\n")[0]?.path, "x")
  assert.deepEqual(parseDiff("The whole diff: https://github.com/a/b/pull/1.diff"), [])
})
