import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { CV, DATES, diffName, EMAIL, EMPLOYER, GITHUB, HIGHLIGHTS, LINKEDIN, LOOKING_FOR, MORE_HIGHLIGHTS, PROJECTS, PULL_REQUESTS, type PullRequest, pullUrl, ROLE, SKILL_GROUPS } from "./content"
import { getPosts } from "./posts"
import { type Files, HOME } from "./shell"

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n")

function pullRequest(pr: PullRequest): string {
  const url = pullUrl(pr)
  const size = `Merged ${pr.merged}. ${pr.files} ${pr.files === 1 ? "file" : "files"}, +${pr.added} -${pr.removed}.`
  const diff = join(process.cwd(), "content", diffName(pr))
  const text = existsSync(diff) ? readFileSync(diff, "utf8").trimEnd() : `The whole diff: ${url}.diff`
  return `${pr.org}/${pr.repo} #${pr.number}\n${pr.text}\n${size}\n${url}\n\n${text}`
}

/** The portfolio as the text files that the command prompt can list and read. */
export function portfolioFiles(): Files {
  const files: Record<string, string> = {
    "about.txt": `Erkin Qarayev\n${ROLE}\n\nLast employer: ${EMPLOYER}, ${DATES}\nLocation: Baku, Azerbaijan (UTC+4)\n${LOOKING_FOR}`,
    "contact.txt": `Email: ${EMAIL}\nGitHub: ${GITHUB}\nLinkedIn: ${LINKEDIN}\nCV: https://erkinres.netlify.app${CV}`,
    "experience.txt": `Software Engineer, ${EMPLOYER}\n${DATES}\n\n${list([...HIGHLIGHTS, ...MORE_HIGHLIGHTS])}`,
    "skills.txt": SKILL_GROUPS.map(({ title, skills, note }) => `${title}: ${skills.join(", ")}\n  ${note}`).join("\n"),
  }
  for (const { title, status, href, summary, details } of PROJECTS) {
    files[`projects/${title.toLowerCase()}.txt`] = [title + (status ? ` (${status})` : ""), summary, list(details), href ?? ""].filter(Boolean).join("\n\n")
  }
  for (const pr of PULL_REQUESTS) files[diffName(pr)] = pullRequest(pr)
  for (const { slug, title, date, body } of getPosts()) files[`blog/${slug}.md`] = `# ${title}\n${date}\n\n${body.trim()}`

  return Object.fromEntries(Object.entries(files).map(([name, text]) => [`${HOME}/${name}`, text]))
}
