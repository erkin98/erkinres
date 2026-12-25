import Desktop from "@/components/desktop/desktop"
import type { WindowSpec } from "@/components/desktop/window"
import type { WindowId } from "@/lib/desk"
import { portfolioEntries } from "@/lib/portfolio"

type Props = { home?: boolean; windows: WindowSpec[]; open: WindowId[] }

/** A page: a menu bar for small screens, and the windows, which larger ones show as a desktop. */
export default function Shell({ home = false, windows, open }: Props) {
  const portfolio = portfolioEntries(home)

  return (
    <div className={home ? undefined : "single"}>
      <header className="page-only menubar">
        <nav aria-label="Primary">
          <ul>
            {portfolio.map(({ id, name, href }) => (
              <li key={id}>
                <a href={id === "about" && !home ? "/" : href}>{name}</a>
              </li>
            ))}
            <li>
              <a href={home ? "#prompt" : "/#prompt"}>Prompt</a>
            </li>
          </ul>
        </nav>
      </header>
      <Desktop home={home} portfolio={portfolio} windows={windows} open={open} />
      <footer className="page-only footer">© 2026 Erkin Qarayev</footer>
    </div>
  )
}
