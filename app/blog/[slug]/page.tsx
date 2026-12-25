import { marked } from "marked"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { alt, size } from "@/app/opengraph-image"
import PostMeta from "@/components/content/post-meta"
import Shell from "@/components/shell"
import { getPosts } from "@/lib/posts"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }))

async function findPost({ params }: Props) {
  const { slug } = await params
  return getPosts().find((post) => post.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary, date } = await findPost(props)
  return {
    title,
    description: summary,
    // Setting openGraph replaces the site-wide one, share image included, so name the image again.
    openGraph: {
      type: "article",
      title,
      description: summary,
      publishedTime: date,
      images: [{ url: "/opengraph-image", alt, ...size }],
    },
  }
}

export default async function PostPage(props: Props) {
  const post = await findPost(props)
  // Links to other sites open in a new tab, as they do elsewhere here.
  const html = marked.parse(post.body, { async: false }).replaceAll('<a href="http', '<a target="_blank" rel="noopener" href="http')
  const body = (
    <>
      <article className="doc sunk scroll">
        <h1>{post.title}</h1>
        <PostMeta post={post} byline />
        {/* Posts are files in this repository, so their HTML is trusted. */}
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      <p className="after">
        <a href="/blog" className="btn">
          All posts
        </a>
      </p>
    </>
  )

  return <Shell windows={[{ id: "post", name: post.title, icon: "blog", title: `${post.slug}.md`, body }]} open={["post"]} />
}
