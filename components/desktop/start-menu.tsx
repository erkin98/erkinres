import { MenuButton, MenuItem, MenuRule, Submenu } from "@/components/desktop/menu"
import type { WindowSpec } from "@/components/desktop/window"
import ExternalLink from "@/components/external-link"
import Icon from "@/components/icon"
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/content"

export type Entry = Pick<WindowSpec, "id" | "name" | "icon"> & { href: string }

type Props = {
  portfolio: Entry[]
  programs: Entry[]
  ready: boolean
  /** Left out when there is nothing to tidy or minimise. */
  onTidy?: () => void
  onMinimiseAll?: () => void
}

const LINKS = [
  { name: "GitHub", href: GITHUB },
  { name: "LinkedIn", href: LINKEDIN },
  { name: `Email ${EMAIL}`, href: `mailto:${EMAIL}` },
]

const entry = ({ id, name, icon, href }: Entry) => (
  <MenuItem key={id} asChild>
    <a href={href}>
      <Icon name={icon} />
      {name}
    </a>
  </MenuItem>
)

export default function StartMenu({ portfolio, programs, ready, onTidy, onMinimiseAll }: Props) {
  return (
    <MenuButton
      side="top"
      className="menu startmenu"
      // A window that was chosen has the focus and keeps it.
      onCloseAutoFocus={(event) => document.activeElement?.closest("[data-window]") && event.preventDefault()}
      button={
        <button type="button" id="start" className="task start" disabled={!ready}>
          <Icon name="start" />
          Start
        </button>
      }
    >
      <p className="banner" aria-hidden="true">
        Erkin Qarayev
      </p>
      <div>
        {portfolio.map(entry)}
        <MenuRule />
        <Submenu label="Programs">{programs.map(entry)}</Submenu>
        <Submenu label="Links">
          {LINKS.map(({ name, href }) => (
            <MenuItem key={href} asChild>
              {href.startsWith("http") ? <ExternalLink href={href}>{name}</ExternalLink> : <a href={href}>{name}</a>}
            </MenuItem>
          ))}
        </Submenu>
        <MenuRule />
        <MenuItem disabled={!onTidy} onSelect={onTidy}>Tidy windows</MenuItem>
        <MenuItem disabled={!onMinimiseAll} onSelect={onMinimiseAll}>Minimise all windows</MenuItem>
      </div>
    </MenuButton>
  )
}
