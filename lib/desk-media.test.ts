import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { DESK } from "./desk-media.ts"

test("the stylesheet and the script agree on when the page is a desktop", () => {
  const css = readFileSync(new URL("../app/desk.css", import.meta.url), "utf8")
  assert.deepEqual([...css.matchAll(/^@media ([^{]+) \{$/gm)].map((match) => match[1]), [DESK])
})
