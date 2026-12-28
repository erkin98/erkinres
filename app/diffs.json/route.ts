import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { diffName, PULL_REQUESTS } from "@/lib/content"

export const dynamic = "force-static"

/** The saved change of each pull request, for its window. */
export function GET() {
  const saved = PULL_REQUESTS.map(diffName).filter((name) => existsSync(join(process.cwd(), "content", name)))
  return Response.json(Object.fromEntries(saved.map((name) => [name, readFileSync(join(process.cwd(), "content", name), "utf8")])))
}
