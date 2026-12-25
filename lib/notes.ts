const KEY = "notes"

/** Where a browser blocks storage, even naming `localStorage` throws. So it is passed as a function, to be tried. */
type GetStore = () => Pick<Storage, "getItem" | "setItem">
export type Notes = Readonly<Record<string, string>>

const isNotes = (value: unknown): value is Notes =>
  typeof value === "object" && value !== null && !Array.isArray(value) && Object.values(value).every((text) => typeof text === "string")

/** The notes kept in this browser. Anything unreadable counts as none. */
export function readNotes(store: GetStore): Notes {
  try {
    const value: unknown = JSON.parse(store().getItem(KEY) ?? "{}")
    return isNotes(value) ? value : {}
  } catch {
    return {}
  }
}

/** Starts from what is stored now, which another tab may have changed. Undefined when the browser refuses. */
function change(store: GetStore, next: (now: Notes) => Notes): Notes | undefined {
  try {
    const notes = next(readNotes(store))
    store().setItem(KEY, JSON.stringify(notes))
    return notes
  } catch {
    return undefined
  }
}

export const saveNote = (store: GetStore, name: string, text: string) => change(store, (now) => ({ ...now, [name]: text }))

export const deleteNote = (store: GetStore, name: string) =>
  change(store, (now) => Object.fromEntries(Object.entries(now).filter(([other]) => other !== name)))
