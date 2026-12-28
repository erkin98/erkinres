"use client"

import { type ReactNode, useState } from "react"
import { flushSync } from "react-dom"
import { isDesk, useHashTarget, useLeaveDesk } from "@/components/client-hooks"
import Icon from "@/components/icon"
import type { Topic } from "@/lib/post-html"

export type BookPost = Topic & { href: string; sections: Topic[]; text: ReactNode }

const topics = (post: BookPost): Topic[] => [post, ...post.sections]
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView()

/** The blog as a help book: contents on the left, the chosen post on the right. Small screens get `list` instead. */
export default function Book({ posts, list }: { posts: [BookPost, ...BookPost[]]; list: ReactNode }) {
  const [at, setAt] = useState(posts[0].id)
  const [contents, setContents] = useState(true)
  /** On a small screen: someone is reading here, so the book stays in place of the list. */
  const [reading, setReading] = useState(false)
  const chosen = posts.find((post) => topics(post).some(({ id }) => id === at)) ?? posts[0]

  useHashTarget((target) => {
    if (!posts.some((post) => topics(post).some(({ id }) => id === target))) return
    // At once: what is not on show yet cannot be scrolled to.
    flushSync(() => {
      setAt(target)
      if (!isDesk()) setReading(true)
    })
    // Only once the desktop has brought the window forward can anything in it scroll.
    requestAnimationFrame(() => scrollTo(target))
  })

  useLeaveDesk(() => {
    if (!document.querySelector("#blog[data-active]")) return
    flushSync(() => setReading(true))
    scrollTo(at)
  })

  const link = ({ id, title }: Topic, icon: "book" | "closed-book" | "topic") => (
    <a href={`#${id}`} aria-current={id === at || undefined}>
      <Icon name={icon} />
      <span>{title}</span>
    </a>
  )

  return (
    <>
      <div className="book" data-reading={reading || undefined}>
        <div className="tools">
          <button type="button" className="btn small" aria-expanded={contents} aria-controls="contents" onClick={() => setContents(!contents)}>
            {contents ? "Hide contents" : "Show contents"}
          </button>
          <a href={chosen.href} target="_blank" className="btn small">
            Open in a new tab
          </a>
        </div>
        <div className="panes-of-book">
          <nav id="contents" aria-label="Posts" hidden={!contents} className="toc sunk scroll">
            <ul>
              {posts.map((post) => (
                <li key={post.id}>
                  {link(post, post === chosen ? "book" : "closed-book")}
                  {post === chosen && post.sections.length > 0 && (
                    <ul>
                      {post.sections.map((section) => (
                        <li key={section.id}>{link(section, "topic")}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div role="region" aria-label={chosen.title} tabIndex={0} data-start-here className="sunk scroll">
            {posts.map(({ id, text }) => (
              <article key={id} id={id} hidden={id !== chosen.id} className="page">
                {text}
              </article>
            ))}
          </div>
        </div>
      </div>
      {list}
    </>
  )
}
