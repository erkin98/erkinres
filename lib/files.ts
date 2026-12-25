import type { Files } from "@/lib/shell"

let files: Promise<Files> | undefined

/** Fetches the portfolio's text files once. After a failure, the next call tries again. */
export function loadFiles(): Promise<Files> {
  files ??= fetch("/files.json", { signal: AbortSignal.timeout(30_000) })
    .then((response): Promise<Files> => (response.ok ? response.json() : Promise.reject(new Error(response.statusText))))
    .catch((error: unknown) => {
      files = undefined
      throw error
    })
  return files
}
