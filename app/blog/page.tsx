import type { Metadata } from "next"

import PostMeta from "@/components/content/post-meta"
import Shell from "@/components/shell"
import { getPosts } from "@/lib/posts"

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes by Erkin Qarayev on JupyterLab, LLM agent tooling and open source.",
}

export default function BlogPage() {
  const posts = getPosts()
  const body = (
    <div className="doc sunk scroll">
      <h1>Blog</h1>
      <p className="mt-2 text-muted">
        Notes by <a href="/">Erkin Qarayev</a> on JupyterLab, LLM agent tooling and open source.
      </p>
      {posts.length === 0 ? (
        <p className="mt-6">No posts yet.</p>
      ) : (
        <ul className="posts">
          {posts.map((post) => (
            <li key={post.slug}>
              <h2>
                <a href={`/blog/${post.slug}`}>{post.title}</a>
              </h2>
              <PostMeta post={post} />
              <p>{post.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )

  // Not "blog", which is the Blog window of the home page.
  return <Shell windows={[{ id: "posts", name: "Blog", icon: "blog", title: "Blog", body }]} open={["posts"]} />
}
