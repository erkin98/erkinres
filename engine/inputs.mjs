// What the built engine depends on in this repository, as one number. The build records it, and a test compares it.
import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"

const read = (path) => readFileSync(new URL(path, import.meta.url))

export function inputsHash() {
  const shims = readdirSync(new URL("shims/", import.meta.url)).sort().map((name) => `shims/${name}`)
  const hash = createHash("sha256")
  for (const path of ["build.mjs", "worker.ts", "../lib/engine-protocol.ts", ...shims]) hash.update(path).update(read(path))
  return hash.digest("hex")
}
