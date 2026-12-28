import assert from "node:assert/strict"
import { test } from "node:test"
import { postHtml, postTopics } from "./post-html.ts"

test("links to other sites open in a new tab, links within this one do not", () => {
  assert.match(postHtml({ body: "[a](https://a.example)" }), /<a target="_blank" rel="noopener" href="https:\/\/a\.example">/)
  assert.doesNotMatch(postHtml({ body: "[a](/blog/b)" }), /target/)
})

test("sections get addresses and plain titles, and headings go two levels down", () => {
  const { html, sections } = postTopics({ slug: "x", body: "## Why `a<b` & *c*\n\n### Part\n\n## The end" })
  assert.deepEqual(sections, [{ id: "post-x_1", title: "Why a<b & c" }, { id: "post-x_2", title: "The end" }])
  assert.match(html, /<h4 id="post-x_1">Why <code>/)
  assert.match(html, /<h5>Part<\/h5>/)
  assert.doesNotMatch(html, /<\/?h[23]/)
})

test("links to other posts stay in the window, and code is left alone", () => {
  const { html } = postTopics({ slug: "x", body: "[b](/blog/b) [all](/blog)\n\n```html\n<h2>x</h2>\n```" })
  assert.match(html, /href="#post-b"/)
  assert.match(html, /href="#blog"/)
  assert.match(html, /&lt;h2&gt;x&lt;\/h2&gt;/)
})
