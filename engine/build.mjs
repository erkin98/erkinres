// Builds public/engine from a checkout of minitui: node engine/build.mjs <path to minitui>
// The engine's source is taken from the pinned commit, never from the working folder.
import { execFileSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { inputsHash } from "./inputs.mjs"

const COMMIT = "a79e418ebc1462a6a699e224641be5025409f9e0"
const [, , minitui] = process.argv
if (!minitui) throw new Error("usage: node engine/build.mjs <path to minitui>")

const here = import.meta.dirname
const out = resolve(here, "../public/engine")
const source = mkdtempSync(join(tmpdir(), "minitui-"))
const archive = execFileSync("git", ["-C", minitui, "archive", COMMIT, "packages", "tsconfig.base.json"], { maxBuffer: 1 << 28 })
execFileSync("tar", ["x", "-C", source], { input: archive })

const from = createRequire(resolve(minitui, "packages/exec/package.json"))
const { build } = createRequire(from.resolve("tsup"))("esbuild")
const shim = (name) => resolve(here, "shims", name)

// esbuild drops types without checking them, and the site's own check has no minitui source. So check the worker here.
symlinkSync(resolve(minitui, "packages/exec/node_modules"), join(source, "node_modules"))
writeFileSync(
  join(source, "tsconfig.json"),
  JSON.stringify({
    extends: "./tsconfig.base.json",
    compilerOptions: {
      noEmit: true,
      composite: false,
      incremental: false,
      allowImportingTsExtensions: true,
      module: "esnext",
      moduleResolution: "bundler",
      lib: ["es2023", "dom", "dom.iterable", "webworker"],
      types: ["node"],
      skipLibCheck: true,
      paths: {
        "minitui/permission/*": [join(source, "packages/exec/src/permission/*")],
        "@minitui/types": [join(source, "packages/types/src/index.ts")],
        "@minitui/sanitizer": [join(source, "packages/sanitizer/src/index.ts")],
      },
    },
    files: [resolve(here, "worker.ts")],
  }),
)
execFileSync(process.execPath, [createRequire(import.meta.url).resolve("typescript/bin/tsc"), "-p", source], { stdio: "inherit" })

mkdirSync(out, { recursive: true })
await build({
  entryPoints: [resolve(here, "worker.ts")],
  outfile: join(out, "worker.js"),
  bundle: true,
  minify: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  legalComments: "none",
  inject: [shim("process.js")],
  define: { __dirname: '"/"' },
  // The "node:" modules are replaced by shims. The other lines only say where a package is.
  alias: {
    "node:path": shim("path.js"),
    "node:os": shim("os.js"),
    "node:url": shim("url.js"),
    "node:fs": shim("fs.js"),
    "node:perf_hooks": shim("perf_hooks.js"),
    "node:sea": shim("sea.js"),
    "minitui/permission": join(source, "packages/exec/src/permission"),
    "@minitui/types": join(source, "packages/types/src/index.ts"),
    "@minitui/sanitizer": join(source, "packages/sanitizer/src/index.ts"),
    "web-tree-sitter": join(from.resolve("web-tree-sitter"), "../tree-sitter.js"),
  },
  // Reached only inside Node, behind checks that are false in a browser.
  external: ["module", "fs/promises"],
  logOverride: { "empty-import-meta": "silent" },
})
for (const [module, file] of [["web-tree-sitter", "tree-sitter.wasm"], ["tree-sitter-bash", "tree-sitter-bash.wasm"]]) {
  copyFileSync(from.resolve(`${module}/${file}`), join(out, file))
}
writeFileSync(join(out, "SOURCE.txt"), `minitui permission engine\nhttps://github.com/erkin98/minitui/tree/${COMMIT}/packages/exec/src/permission\nBuilt with engine/build.mjs from inputs ${inputsHash()}\n`)
// The link first, so that nothing can follow it into minitui.
rmSync(join(source, "node_modules"))
rmSync(source, { recursive: true })
