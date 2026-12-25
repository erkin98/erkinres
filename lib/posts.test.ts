import assert from "node:assert/strict"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { getPosts, parsePost } from "./posts.ts"

const header = (extra = "") => `---\ntitle: A: B\nsummary: S\ndate: 2026-02-28\n${extra}---\nBody\n\n---\n\nMore`
const parse = (source: string) => parsePost({ slug: "x", source })

test("reads the header and keeps the body intact", () => {
  const post = parse(header())
  assert.equal(post.title, "A: B")
  assert.equal(post.draft, false)
  assert.equal(post.body, "Body\n\n---\n\nMore")
})

test("marks drafts", () => assert.equal(parse(header("draft: true\n")).draft, true))

test("rejects a bad header", () => {
  assert.throws(() => parse("no header"), /missing --- header/)
  assert.throws(() => parse(header().replace("title: A: B\n", "")), /missing "title"/)
  assert.throws(() => parse(header().replace("02-28", "02-31")), /real YYYY-MM-DD/)
})

test("rejects anything but true or false for draft", () => {
  assert.equal(parse(header("draft: false\n")).draft, false)
  for (const line of ["draft: True", "draft: yes", 'draft: "true"', "draft: true # wip"]) {
    assert.throws(() => parse(header(`${line}\n`)), /draft must be true or false/, line)
  }
})

test("rejects unknown header lines", () => {
  assert.throws(() => parse(header("Draft: true\n")), /unknown header line "Draft: true"/)
  assert.throws(() => parse(header("no colon\n")), /unknown header line "no colon"/)
})

test("rejects file names that are not plain addresses", () => {
  for (const slug of ["səsli-agent", "my post", "Upper"]) {
    assert.throws(() => parsePost({ slug, source: header() }), /file name/, slug)
  }
})

test("returns no posts when the folder is missing", () => assert.deepEqual(getPosts("/no/such/folder"), []))

test("rejects a header line that is there twice", () => {
  assert.throws(() => parse(header("draft: true\ndraft: false\n")), /"draft" is there twice/)
})

test("a published site has no drafts, and its newest post is first", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "posts-"))
  t.after(() => rmSync(dir, { recursive: true }))
  const before = process.env.NODE_ENV
  t.after(() => Object.assign(process.env, { NODE_ENV: before ?? "" }))
  for (const [name, date, draft] of [["old", "2026-01-01", false], ["new", "2026-03-01", false], ["secret", "2026-02-01", true]] as const) {
    writeFileSync(join(dir, `${name}.md`), `---\ntitle: T\nsummary: S\ndate: ${date}\ndraft: ${draft}\n---\nBody`)
  }
  Object.assign(process.env, { NODE_ENV: "production" })
  assert.deepEqual(getPosts(dir).map(({ slug }) => slug), ["new", "old"])
  Object.assign(process.env, { NODE_ENV: "development" })
  assert.deepEqual(getPosts(dir).map(({ slug }) => slug), ["new", "secret", "old"])
})
