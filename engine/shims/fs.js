// The visitor's machine has no files the engine could look up, so nothing resolves. The one file it does need, the
// grammar, is fetched from beside the script.
const missing = (path) => {
  throw Object.assign(new Error(`ENOENT: ${path}`), { code: "ENOENT" })
}
export const constants = { X_OK: 1 }
export const existsSync = (path) => path === new URL("tree-sitter-bash.wasm", self.location.href).pathname
export const realpathSync = missing
export const accessSync = missing
