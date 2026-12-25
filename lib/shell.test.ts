import assert from "node:assert/strict"
import { test } from "node:test"
import { HOME, read, resolvePath, shorten } from "./shell.ts"

const files = { [`${HOME}/about.txt`]: "Hello", [`${HOME}/projects/minitui.txt`]: "An agent" }

test("paths resolve like a shell's", () => {
  assert.equal(resolvePath("~/a/../b", "/x"), `${HOME}/b`)
  assert.equal(resolvePath("$HOME", "/x"), HOME)
  assert.equal(resolvePath("../../../..", HOME), "/")
  assert.equal(resolvePath("~other", "/x"), "/x/~other")
  assert.equal(shorten(`${HOME}/projects`), "~/projects")
  assert.equal(shorten("/home/visitors"), "/home/visitors")
})

test("ls, cat and cd read the portfolio", () => {
  assert.equal(read(["ls"], HOME, files)?.output, "about.txt\nprojects/")
  assert.equal(read(["ls", "-la", "projects"], HOME, files)?.output, "minitui.txt")
  assert.equal(read(["cat", "../about.txt"], `${HOME}/projects`, files)?.output, "Hello")
  assert.deepEqual(read(["cd", "projects"], HOME, files), { output: "", cwd: `${HOME}/projects` })
  assert.equal(read(["ls", "/"], HOME, files)?.output, "home/")
})

test("mistakes get a shell's answers", () => {
  assert.match(read(["cat", "projects"], HOME, files)?.output ?? "", /Is a directory/)
  assert.match(read(["cat", "nope"], HOME, files)?.output ?? "", /No such file/)
  assert.match(read(["cd", "about.txt"], HOME, files)?.output ?? "", /Not a directory/)
  assert.match(read(["cat", "constructor"], HOME, files)?.output ?? "", /No such file/)
})

test("nothing else is ever run", () => {
  assert.equal(read(["npm", "install"], HOME, files), undefined)
  assert.equal(read([], HOME, files), undefined)
})

test("the small commands print what a shell would", () => {
  assert.equal(read(["whoami"], HOME, files)?.output, "visitor")
  assert.equal(read(["pwd"], `${HOME}/projects`, files)?.output, `${HOME}/projects`)
  assert.equal(read(["echo", "-x", "hi"], HOME, files)?.output, "-x hi")
  assert.equal(read(["cat", "about.txt", "projects/minitui.txt"], HOME, files)?.output, "Hello\nAn agent")
  assert.equal(read(["ls", "about.txt"], HOME, files)?.output, "about.txt")
})
