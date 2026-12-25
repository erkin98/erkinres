import type { Rule } from "./engine-protocol.ts"
import { type Files, HOME } from "./shell.ts"

/**
 * The rules the command prompt starts with. minitui itself starts with none. Each one allows a single command, letter
 * for letter: a rule for "cat" as such would also allow `cat /etc/shadow`, and one for "echo" would allow writing files.
 */
export function startingRules(files: Files): Rule[] {
  const names = Object.keys(files).map((path) => path.slice(HOME.length + 1))
  const folders = [...new Set(names.filter((name) => name.includes("/")).map((name) => name.slice(0, name.lastIndexOf("/"))))]
  const commands = [
    "ls",
    "ls -la",
    "pwd",
    "whoami",
    "cd",
    "cd ~",
    "cd ..",
    ...folders.flatMap((folder) => [`ls ${folder}`, `ls ${folder}/`, `cd ${folder}`, `cd ${folder}/`]),
    // From the home folder, and from the file's own folder.
    ...names.flatMap((name) => [`cat ${name}`, `cat ${name.slice(name.lastIndexOf("/") + 1)}`]),
  ]
  return [
    ...[...new Set(commands)].map((pattern) => ({ pattern, effect: "allow", layer: "user", exact: true }) as const),
    { pattern: "git push", effect: "deny", layer: "project" },
  ]
}
