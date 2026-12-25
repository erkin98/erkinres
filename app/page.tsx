import About from "@/components/content/about"
import Contact from "@/components/content/contact"
import Experience from "@/components/content/experience"
import LatestPost from "@/components/content/latest-post"
import Projects from "@/components/content/projects"
import PullRequests from "@/components/content/pull-requests"
import Skills from "@/components/content/skills"
import type { WindowSpec } from "@/components/desktop/window"
import Shell from "@/components/shell"
import { PROJECTS } from "@/lib/content"
import { SECTIONS } from "@/lib/portfolio"
import { getPosts } from "@/lib/posts"

export default function Page() {
  const [latest] = getPosts()
  const blog: WindowSpec[] = latest
    ? [{ id: "blog", name: "Blog", icon: "blog", title: "Blog", heading: true, body: <LatestPost post={latest} /> }]
    : []
  const windows: WindowSpec[] = [
    { ...SECTIONS.about, title: "About", body: <About /> },
    {
      ...SECTIONS.pulls,
      title: "Merged open-source pull requests",
      heading: true,
      body: <PullRequests />,
    },
    {
      ...SECTIONS.projects,
      title: "Projects",
      heading: true,
      body: <Projects />,
      status: `${PROJECTS.length} projects. Select one to see how it works.`,
    },
    { ...SECTIONS.experience, title: "Experience", heading: true, body: <Experience /> },
    { ...SECTIONS.skills, title: "Skills", heading: true, body: <Skills /> },
    ...blog,
    { ...SECTIONS.contact, title: "Contact", heading: true, body: <Contact /> },
  ]

  return <Shell home windows={windows} open={[...blog.map(({ id }) => id), "prompt", "pulls", "about"]} />
}
