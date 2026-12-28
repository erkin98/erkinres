/** By the name that `diffName` gives. A change without a saved diff is not in it. */
type Diffs = Readonly<Record<string, string>>

let diffs: Promise<Diffs> | undefined

/** Fetches the changes of all pull requests once. After a failure, the next call tries again. */
export function loadDiffs(): Promise<Diffs> {
  diffs ??= fetch("/diffs.json", { signal: AbortSignal.timeout(30_000) })
    .then((response): Promise<Diffs> => (response.ok ? response.json() : Promise.reject(new Error(response.statusText))))
    .catch((error: unknown) => {
      diffs = undefined
      throw error
    })
  return diffs
}
