import type { Entry } from "@/components/desktop/start-menu"
import { getPosts } from "@/lib/posts"

/** The windows of the home page as shortcuts and menus show them. */
export const SECTIONS = {
  about: { id: "about", name: "About", icon: "about" },
  pulls: { id: "pulls", name: "Pull requests", icon: "pulls" },
  projects: { id: "projects", name: "Projects", icon: "projects" },
  experience: { id: "experience", name: "Experience", icon: "experience" },
  skills: { id: "skills", name: "Skills", icon: "skills" },
  contact: { id: "contact", name: "Contact", icon: "contact" },
} as const

/** Every part of the portfolio with its address. No point sending readers to an empty blog. */
export function portfolioEntries(home: boolean): Entry[] {
  const entries: Entry[] = Object.values(SECTIONS).map((entry) => ({ ...entry, href: `${home ? "" : "/"}#${entry.id}` }))
  return getPosts().length > 0 ? [...entries, { id: "blog", name: "Blog", icon: "blog", href: home ? "#blog" : "/blog" }] : entries
}
