import PostMeta from "@/components/content/post-meta"
import type { Post } from "@/lib/posts"

export default function LatestPost({ post }: { post: Post }) {
  return (
    <article>
      <h3>
        <a href={`/blog/${post.slug}`}>{post.title}</a>
      </h3>
      <PostMeta post={post}>
        <a href="/blog">All posts</a>
      </PostMeta>
      <p>{post.summary}</p>
    </article>
  )
}
