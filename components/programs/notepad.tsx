"use client"

import { type FormEvent, useEffect, useRef, useState } from "react"
import { MenuButton, MenuItem, MenuRule, Submenu } from "@/components/desktop/menu"
import { deleteNote, type Notes, readNotes, saveNote } from "@/lib/notes"

type Note = { name?: string; text: string }
/** What to open next: a saved note, or a new one. Its text is read then, as it may change before. */
type Next = { name?: string }
/** What the bar under the menu asks for, if anything. */
type Asking =
  | { kind: "name"; then?: Next }
  | { kind: "replace"; name: string; then?: Next }
  | { kind: "unsaved"; then: Next }
  | { kind: "delete"; name: string }

const EMPTY: Note = { text: "" }
const store = () => localStorage

export default function Notepad() {
  const [notes, setNotes] = useState<Notes>({})
  const [note, setNote] = useState<Note>(EMPTY)
  const [asking, setAsking] = useState<Asking>()
  const [message, setMessage] = useState("")
  const area = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const read = () => setNotes(readNotes(store))
    read()
    // Sent when another tab saves.
    addEventListener("storage", read)
    return () => removeEventListener("storage", read)
  }, [])

  const saved = note.name === undefined ? "" : notes[note.name]
  const unsaved = note.text !== saved

  const open = ({ name }: Next) => {
    setNote(name === undefined ? EMPTY : { name, text: readNotes(store)[name] ?? "" })
    setAsking(undefined)
    setMessage("")
    area.current?.focus()
  }
  const leaveFor = (next: Next) => (unsaved ? setAsking({ kind: "unsaved", then: next }) : open(next))

  const stopAsking = () => {
    setAsking(undefined)
    area.current?.focus()
  }

  /** False when the browser refuses. The note then stays as it is, on screen. */
  const changed = (next: Notes | undefined, done: string) => {
    if (next) setNotes(next)
    setMessage(next ? done : "This browser blocked the change.")
    return next !== undefined
  }

  const save = (name: string, then?: Next) => {
    if (!changed(saveNote(store, name, note.text), `Saved ${name} in this browser`)) return
    if (then) return open(then)
    setNote({ ...note, name })
    stopAsking()
  }

  const onName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name")).trim()
    const then = asking?.kind === "name" ? asking.then : undefined
    if (name !== note.name && Object.hasOwn(readNotes(store), name)) setAsking({ kind: "replace", name, then })
    else if (name) save(name, then)
  }

  const remove = (name: string) => {
    if (!changed(deleteNote(store, name), `Deleted ${name}`)) return
    setNote(EMPTY)
    stopAsking()
  }

  const names = Object.keys(notes).sort()

  return (
    <div className="notepad" onKeyDown={(event) => event.key === "Escape" && asking && stopAsking()}>
      <div className="menurow">
        <MenuButton
          button={
            <button type="button" className="menubtn">
              File
            </button>
          }
        >
          <MenuItem onSelect={() => leaveFor({})}>New</MenuItem>
          <Submenu label="Open" disabled={names.length === 0}>
            {names.map((name) => (
              <MenuItem key={name} onSelect={() => leaveFor({ name })}>
                {name}
              </MenuItem>
            ))}
          </Submenu>
          <MenuItem onSelect={() => (note.name ? save(note.name) : setAsking({ kind: "name" }))}>Save</MenuItem>
          <MenuItem onSelect={() => setAsking({ kind: "name" })}>Save as…</MenuItem>
          <MenuRule />
          <MenuItem
            disabled={note.name === undefined || !(note.name in notes)}
            onSelect={() => note.name && setAsking({ kind: "delete", name: note.name })}
          >
            Delete
          </MenuItem>
        </MenuButton>
      </div>

      {asking?.kind === "name" && (
        <form className="askbar" onSubmit={onName}>
          <label>
            Name{" "}
            <input
              name="name"
              className="field"
              defaultValue={note.name ?? "note.txt"}
              required
              pattern=".*\S.*"
              title="At least one letter or digit"
              maxLength={40}
              autoFocus
              onFocus={(event) => event.target.select()}
            />
          </label>
          <button className="btn">Save</button>
          <button type="button" className="btn" onClick={stopAsking}>
            Cancel
          </button>
        </form>
      )}
      {asking?.kind === "replace" && (
        <div role="group" aria-label={`Replace ${asking.name}?`} className="askbar">
          <p>There is already a note called {asking.name}.</p>
          <button type="button" className="btn" autoFocus onClick={stopAsking}>
            Keep it
          </button>
          <button type="button" className="btn" onClick={() => save(asking.name, asking.then)}>
            Replace
          </button>
        </div>
      )}
      {asking?.kind === "unsaved" && (
        <div role="group" aria-label="Your changes are not saved" className="askbar">
          <p>Your changes are not saved.</p>
          <button
            type="button"
            className="btn"
            autoFocus
            onClick={() => {
              if (note.name === undefined) setAsking({ kind: "name", then: asking.then })
              else save(note.name, asking.then)
            }}
          >
            Save
          </button>
          <button type="button" className="btn" onClick={() => open(asking.then)}>
            Discard
          </button>
          <button type="button" className="btn" onClick={stopAsking}>
            Cancel
          </button>
        </div>
      )}
      {asking?.kind === "delete" && (
        <div role="group" aria-label={`Delete ${asking.name}?`} className="askbar">
          <p>Delete {asking.name}? This cannot be undone.</p>
          <button type="button" className="btn" autoFocus onClick={stopAsking}>
            Keep it
          </button>
          <button type="button" className="btn" onClick={() => remove(asking.name)}>
            Delete
          </button>
        </div>
      )}

      <textarea
        ref={area}
        className="sunk"
        data-start-here
        aria-label="Note"
        spellCheck={false}
        value={note.text}
        onChange={(event) => {
          setNote({ ...note, text: event.target.value })
          setMessage("")
        }}
      />
      <p className="sb" role="status">
        {message || `${note.name ?? "Untitled"}${unsaved ? ", not saved" : ""}`}
      </p>
    </div>
  )
}
