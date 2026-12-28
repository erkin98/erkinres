import About from "@/components/content/about"
import Book, { type BookPost } from "@/components/content/book"
import Contact from "@/components/content/contact"
import Experience from "@/components/content/experience"
import PostMeta from "@/components/content/post-meta"
import Posts from "@/components/content/posts"
import Projects from "@/components/content/projects"
import PullRequests from "@/components/content/pull-requests"
import Skills from "@/components/content/skills"
import type { WindowSpec } from "@/components/desktop/window"
import Shell from "@/components/shell"
import { PROJECTS } from "@/lib/content"
import { SECTIONS } from "@/lib/portfolio"
import { postTopics, topicId } from "@/lib/post-html"
import { getPosts, type Post } from "@/lib/posts"

function bookPost(post: Post): BookPost {
  const { html, sections } = postTopics(post)
  const text = (
    <>
      <h3>{post.title}</h3>
      <PostMeta post={post} />
      {/* Posts are files in this repository, so their HTML is trusted. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  )
  return { id: topicId(post.slug), title: post.title, href: `/blog/${post.slug}`, sections, text }
}

export default function Page() {
  const posts = getPosts()
  const [newest, ...older] = posts
  // ponytail: every post is in the page, about 5 KB each. With dozens of them, load the older ones when they are chosen.
  const book = newest && <Book posts={[bookPost(newest), ...older.map(bookPost)]} list={<Posts posts={posts} />} />
  const blog: WindowSpec[] = book ? [{ id: "blog", name: "Blog", icon: "blog", title: "Blog", heading: true, body: book }] : []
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

  return <Shell home windows={windows} open={[...blog.map(({ id }) => id), "pulls", "about"]} />
}
