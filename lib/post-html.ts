import { marked } from "marked"
import type { Post } from "./posts"

/** A place in the Blog window, with its address on the home page. */
export type Topic = { id: string; title: string }

/** A post's Markdown as HTML. Links to other sites open in a new tab, as they do elsewhere here. */
export const postHtml = ({ body }: Pick<Post, "body">) =>
  marked.parse(body, { async: false }).replaceAll('<a href="http', '<a target="_blank" rel="noopener" href="http')

const CHARACTERS: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&amp;": "&" }
const plain = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&(lt|gt|quot|#39|amp);/g, (code) => CHARACTERS[code] ?? code)

export const topicId = (slug: string) => `post-${slug}`

/**
 * A post for the Blog window: its sections get addresses, its headings go below the window's own, and links to other
 * posts stay in the window.
 */
export function postTopics(post: Pick<Post, "slug" | "body">): { html: string; sections: Topic[] } {
  const sections: Topic[] = []
  const html = postHtml(post)
    .replace(/<h2>(.*?)<\/h2>/g, (_, title: string) => {
      // An underscore cannot be in a post's address, so this is never another post.
      const id = `${topicId(post.slug)}_${sections.length + 1}`
      sections.push({ id, title: plain(title) })
      return `<h2 id="${id}">${title}</h2>`
    })
    .replace(/<(\/?)h([2-4])\b/g, (_, end: string, level: string) => `<${end}h${Number(level) + 2}`)
    .replaceAll('href="/blog/', `href="#${topicId("")}`)
    .replaceAll('href="/blog"', 'href="#blog"')
  return { html, sections }
}
