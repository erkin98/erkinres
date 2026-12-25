/** Text files by absolute path. Folders exist only as parts of these paths. */
export type Files = Readonly<Record<string, string>>

export const HOME = "/home/visitor"

export const shorten = (path: string) => (path === HOME || path.startsWith(`${HOME}/`) ? `~${path.slice(HOME.length)}` : path)

export function resolvePath(path: string, cwd: string) {
  const from = path.replace(/^(~|\$HOME|\$\{HOME\})(?=\/|$)/, HOME)
  const parts: string[] = []
  for (const part of (from.startsWith("/") ? from : `${cwd}/${from}`).split("/")) {
    if (part === "..") parts.pop()
    else if (part && part !== ".") parts.push(part)
  }
  return `/${parts.join("/")}`
}

const inside = (folder: string) => (folder === "/" ? "/" : `${folder}/`)
const isFolder = (files: Files, path: string) => Object.keys(files).some((file) => file.startsWith(inside(path)))

function list(files: Files, folder: string) {
  const names = Object.keys(files)
    .filter((file) => file.startsWith(inside(folder)))
    .map((file) => file.slice(inside(folder).length))
    .map((rest) => (rest.includes("/") ? `${rest.split("/")[0]}/` : rest))
  return [...new Set(names)].sort()
}

type Result = { output: string; cwd?: string }

/**
 * What an allowed command prints, for the few that only read the portfolio. Undefined for any other command: nothing
 * is ever run. `argv` is the engine's own reading of the command, so there is no second parser to disagree with it.
 */
export function read(argv: readonly string[], cwd: string, files: Files): Result | undefined {
  const [name, ...rest] = argv
  const paths = rest.filter((word) => !word.startsWith("-"))

  switch (name) {
    case "pwd":
      return { output: cwd }
    case "whoami":
      return { output: "visitor" }
    case "echo":
      return { output: rest.join(" ") }
    case "cd": {
      const target = resolvePath(paths[0] ?? "~", cwd)
      if (isFolder(files, target)) return { output: "", cwd: target }
      return { output: `cd: ${paths[0]}: ${target in files ? "Not a directory" : "No such file or directory"}` }
    }
    case "ls": {
      const outputs = (paths.length > 0 ? paths : ["."]).map((path) => {
        const target = resolvePath(path, cwd)
        if (target in files) return path
        return isFolder(files, target) ? list(files, target).join("\n") : `ls: ${path}: No such file or directory`
      })
      return { output: outputs.join("\n") }
    }
    case "cat": {
      if (paths.length === 0) return { output: "cat: name a file, for example: cat about.txt" }
      const outputs = paths.map((path) => {
        const target = resolvePath(path, cwd)
        return files[target] ?? `cat: ${path}: ${isFolder(files, target) ? "Is a directory" : "No such file or directory"}`
      })
      return { output: outputs.join("\n") }
    }
    default:
      return undefined
  }
}
