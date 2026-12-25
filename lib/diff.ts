type DiffLine = { kind: "added" | "removed" | "same" | "place"; text: string }
export type DiffFile = { path: string; added: number; removed: number; lines: DiffLine[] }

const KINDS: Record<string, DiffLine["kind"]> = { "+": "added", "-": "removed", "@": "place", "\\": "place" }

/** Reads what `git diff` prints. Any text before the first file is left out. */
export function parseDiff(text: string): DiffFile[] {
  // Inside a file every line starts with a sign or a space, so only git itself starts one with "diff".
  const parts = text.split(/^(?=diff --git )/m).filter((part) => part.startsWith("diff --git "))

  return parts.map((part) => {
    const all = part.trimEnd().split("\n")
    const start = all.findIndex((line) => line.startsWith("@@"))
    const head = start === -1 ? all : all.slice(0, start)
    const named = head.findLast((line) => /^(\+\+\+ b|--- a)\//.test(line))
    const lines = (start === -1 ? [] : all.slice(start)).map((line) => ({ kind: KINDS[line.charAt(0)] ?? "same", text: line }))

    return {
      path: named?.slice("+++ b/".length) ?? "",
      added: lines.filter(({ kind }) => kind === "added").length,
      removed: lines.filter(({ kind }) => kind === "removed").length,
      lines,
    }
  })
}
