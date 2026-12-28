import Icon from "@/components/icon"
import type { Post } from "@/lib/posts"

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" })

/** Every post, newest first, as a folder shows its files with their details. */
export default function Posts({ posts }: { posts: Post[] }) {
  return (
    <div className="sunk scroll">
      <table className="rows">
        <caption className="sr-only">Blog posts</caption>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Summary</th>
            <th scope="col">Published</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.slug}>
              <td className="title">
                <Icon name="blog" />
                <a href={`/blog/${post.slug}`}>{post.title}</a>
                {post.draft && <span className="draft">Draft</span>}
              </td>
              <td className="summary">{post.summary}</td>
              <td className="date">
                <time dateTime={post.date}>{day.format(new Date(post.date))}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
