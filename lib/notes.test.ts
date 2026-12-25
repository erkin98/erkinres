import assert from "node:assert/strict"
import { test } from "node:test"
import { deleteNote, readNotes, saveNote } from "./notes.ts"

const browser = (value: string | null = null) => {
  const store = { getItem: () => value, setItem: (_: string, next: string) => void (value = next) }
  return () => store
}

test("notes come back as they were saved", () => {
  const store = browser()
  assert.deepEqual(saveNote(store, "a.txt", 'line\n"two"'), { "a.txt": 'line\n"two"' })
  assert.deepEqual(readNotes(store), { "a.txt": 'line\n"two"' })
})

test("saving or deleting one note leaves the others, also those another tab has saved", () => {
  const store = browser()
  saveNote(store, "a.txt", "A")
  saveNote(store, "b.txt", "B")
  assert.deepEqual(saveNote(store, "a.txt", "A2"), { "a.txt": "A2", "b.txt": "B" })
  assert.deepEqual(deleteNote(store, "a.txt"), { "b.txt": "B" })
  assert.deepEqual(readNotes(store), { "b.txt": "B" })
})

test("damaged or foreign data counts as no notes", () => {
  for (const value of [null, "{", "[]", "null", '{"a":1}']) assert.deepEqual(readNotes(browser(value)), {})
})

test("a refusal by the browser is reported, not thrown", () => {
  const refuse = () => {
    throw new Error("refused")
  }
  const full = () => ({ getItem: () => null, setItem: refuse })
  // Reading `localStorage` itself throws where site data is blocked.
  for (const store of [full, refuse]) {
    assert.deepEqual(readNotes(store), {})
    assert.equal(saveNote(store, "a.txt", "A"), undefined)
    assert.equal(deleteNote(store, "a.txt"), undefined)
  }
})
