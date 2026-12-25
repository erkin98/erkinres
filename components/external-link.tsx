import type { ComponentProps } from "react"

/** A link to another site. It opens in a new tab, so that this one stays open. */
export default function ExternalLink(props: ComponentProps<"a">) {
  return <a target="_blank" rel="noopener" {...props} />
}
