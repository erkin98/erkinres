import "react"

declare module "react" {
  // Custom properties, which React's own type leaves out.
  interface CSSProperties {
    [property: `--${string}`]: string | undefined
  }
}
