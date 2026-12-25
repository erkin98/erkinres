import type { Metadata } from "next"

import Icon from "@/components/icon"
import Shell from "@/components/shell"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  const body = (
    <div className="dialog">
      <Icon name="alert" className="size-12" />
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <a href="/" className="btn primary">
        Go to the home page
      </a>
    </div>
  )

  return (
    <Shell windows={[{ id: "not-found", name: "Page not found", icon: "alert", title: "404", body }]} open={["not-found"]} />
  )
}
