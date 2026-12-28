import { formatDate, type Post } from "@/lib/posts"

export default function PostMeta({ post, byline = false }: { post: Post; byline?: boolean }) {
  return (
    <p className="meta">
      {post.draft && <span className="draft">Draft</span>}
      {byline && <a href="/">Erkin Qarayev</a>}
      <time dateTime={post.date}>{formatDate(post.date)}</time>
    </p>
  )
}
