import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

export type Post = {
  slug: string
  title: string
  summary: string
  date: string
  draft: boolean
  body: string
}

const DIR = join(process.cwd(), "content/blog")
const KEYS = ["title", "summary", "date", "draft"]

/** Splits a post into its `key: value` header and Markdown body. Throws on a bad header, so the build stops. */
export function parsePost({ slug, source }: { slug: string; source: string }): Post {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`"${slug}.md": a post's file name is its address, so use only a-z, 0-9 and hyphens`)
  }

  const [, header, body] = source.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
  if (header === undefined || body === undefined) throw new Error(`${slug}: missing --- header`)

  const fields = new Map<string, string>()
  for (const line of header.split("\n")) {
    const colon = line.indexOf(":")
    const key = line.slice(0, Math.max(colon, 0)).trim()
    if (!KEYS.includes(key)) throw new Error(`${slug}: unknown header line "${line}"`)
    if (fields.has(key)) throw new Error(`${slug}: "${key}" is there twice`)
    fields.set(key, line.slice(colon + 1).trim())
  }
  const required = (key: string) => {
    const value = fields.get(key)
    if (!value) throw new Error(`${slug}: missing "${key}"`)
    return value
  }

  const date = required("date")
  const parsed = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`${slug}: date must be a real YYYY-MM-DD day, got "${date}"`)
  }

  // Strict on purpose: a typo here must stop the build, not publish the draft.
  const draft = fields.get("draft") ?? "false"
  if (draft !== "true" && draft !== "false") throw new Error(`${slug}: draft must be true or false, got "${draft}"`)

  return { slug, title: required("title"), summary: required("summary"), date, draft: draft === "true", body }
}

/** Newest first. Drafts appear only in `pnpm dev`. */
export function getPosts(dir = DIR): Post[] {
  // Git drops empty folders, so this one is gone after the last post is deleted.
  if (!existsSync(dir)) return []

  return readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parsePost({ slug: file.slice(0, -3), source: readFileSync(join(dir, file), "utf8") }))
    .filter((post) => !post.draft || process.env.NODE_ENV !== "production")
    .sort((a, b) => b.date.localeCompare(a.date))
}

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
