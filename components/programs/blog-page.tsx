"use client"

import { useEffect, useState } from "react"

/** A page of the blog, read in a window, so that the rest of the desktop stays as it is. */
export default function BlogPage({ href }: { href: string }) {
  const [html, setHtml] = useState<string>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const stop = new AbortController()
    fetch(href, { signal: stop.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
      .then((text) => {
        const page = new DOMParser().parseFromString(text, "text/html").querySelector(".doc")
        if (!page) throw new Error("no text on that page")
        setHtml(page.innerHTML)
      })
      .catch(() => stop.signal.aborted || setFailed(true))
    return () => stop.abort()
  }, [href])

  return (
    <>
      {html === undefined ? (
        <p className="doc sunk scroll">{failed ? "This page could not be loaded here. Try it in a new tab." : "Loading…"}</p>
      ) : (
        // The same page that is at this address, made from files in this repository, so its HTML is trusted.
        <div role="region" aria-label="Page" tabIndex={0} className="doc sunk scroll" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      <p className="after flex gap-2.5">
        {href !== "/blog" && (
          <a href="/blog" className="btn">
            All posts
          </a>
        )}
        <a href={href} target="_blank" className="btn">
          Open in a new tab
        </a>
      </p>
    </>
  )
}
