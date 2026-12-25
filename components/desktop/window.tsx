import type { CSSProperties, ReactNode } from "react"
import { MenuButton, MenuItem, MenuRule } from "@/components/desktop/menu"
import { noSelection, onBar, usePlace } from "@/components/desktop/use-place"
import Icon, { type IconName } from "@/components/icon"
import type { Edge, Rect, Win, WindowId } from "@/lib/desk"

export type WindowSpec = {
  id: WindowId
  /** Short name for icons, menus and the task bar. */
  name: string
  icon: IconName
  title: ReactNode
  /** Makes the title the window's h2. Left out where the body has its own heading. */
  heading?: boolean
  body: ReactNode
  status?: string
  /** Not on small screens, in print or without JavaScript. */
  deskOnly?: boolean
}

type Props = {
  spec: WindowSpec
  /** Undefined when the window is closed. */
  win: Win | undefined
  layer: number
  active: boolean
  ready: boolean
  onRaise: () => void
  onMinimise: () => void
  onMaximise: () => void
  onClose: () => void
  onPlace: (rect: Rect | undefined) => void
}

const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"]

const placed = (rect: Rect | undefined): CSSProperties | undefined =>
  rect && { "--x": `${rect.x}px`, "--y": `${rect.y}px`, "--w": `${rect.w}px`, "--h": `${rect.h}px` }

export default function Window({ spec, win, layer, active, ready, onRaise, onMinimise, onMaximise, onClose, onPlace }: Props) {
  const { id, name, icon, title, heading, body, status, deskOnly } = spec
  const place = usePlace(id, win?.rect, onPlace)
  const maximised = win?.maximised === true
  const Title = heading ? "h2" : "span"
  const focusWindow = () => document.getElementById(id)?.focus()

  return (
    <section
      id={id}
      data-window
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={deskOnly ? "win desk-only" : "win"}
      data-closed={!win || undefined}
      data-minimised={win?.minimised || undefined}
      data-maximised={maximised || undefined}
      data-placed={win?.rect ? true : undefined}
      data-active={active || undefined}
      style={{ zIndex: layer, ...placed(win?.rect) }}
      onPointerDown={onRaise}
      onFocus={onRaise}
      onKeyDown={place.onKeyDown}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && place.stopArrows()}
    >
      <div
        className="tb"
        onMouseDown={onBar(noSelection)}
        onPointerDown={maximised ? undefined : onBar(place.pullToMove)}
        onDoubleClick={onBar(onMaximise)}
      >
        <Icon name={icon} className="page-only size-4" />
        <MenuButton
          // Arrow keys go to the window next, not to the button that opened this menu.
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            focusWindow()
          }}
          button={
            <button type="button" className="desk-only sysmenu" aria-label={`${name} window menu`} disabled={!ready}>
              <Icon name={icon} />
            </button>
          }
        >
          <MenuItem disabled={maximised} onSelect={() => place.startArrows("move")}>
            Move with arrow keys
          </MenuItem>
          <MenuItem disabled={maximised} onSelect={() => place.startArrows("size")}>
            Size with arrow keys
          </MenuItem>
          <MenuRule />
          <MenuItem onSelect={onMinimise}>Minimise</MenuItem>
          <MenuItem onSelect={onMaximise}>{maximised ? "Restore" : "Maximise"}</MenuItem>
          <MenuItem onSelect={onClose}>Close</MenuItem>
        </MenuButton>
        <Title id={`${id}-title`} className="tt">
          {title}
        </Title>
        <span role="status" className="hint">
          {place.arrows && `Arrow keys ${place.arrows === "move" ? "move" : "resize"}, Enter ends, Escape undoes`}
        </span>
        <span className={ready ? "desk-only caps" : "desk-only caps invisible"}>
          <button type="button" className="cap cap-min" aria-label={`Minimise ${name}`} onClick={onMinimise} />
          <button
            type="button"
            className={maximised ? "cap cap-restore" : "cap cap-max"}
            aria-label={`${maximised ? "Restore" : "Maximise"} ${name}`}
            onClick={onMaximise}
          />
          <button type="button" className="cap cap-close" aria-label={`Close ${name}`} onClick={onClose} />
        </span>
      </div>
      <div className="wb">{body}</div>
      {status && <p className="sb">{status}</p>}
      {ready && !maximised && EDGES.map((edge) => <span key={edge} className={`edge edge-${edge}`} onMouseDown={noSelection} onPointerDown={place.pullEdge(edge)} />)}
    </section>
  )
}
