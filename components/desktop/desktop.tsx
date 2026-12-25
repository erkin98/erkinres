"use client"

import * as ContextMenu from "@radix-ui/react-context-menu"
import { Component, lazy, type MouseEvent, type ReactNode, Suspense, useState } from "react"
import { flushSync } from "react-dom"
import { isDesk, useHashTarget, useReady } from "@/components/client-hooks"
import Clock from "@/components/desktop/clock"
import StartMenu, { type Entry } from "@/components/desktop/start-menu"
import Window, { type WindowSpec } from "@/components/desktop/window"
import Icon from "@/components/icon"
import BlogPage from "@/components/programs/blog-page"
import Notepad from "@/components/programs/notepad"
import Prompt from "@/components/programs/prompt"
import PullRequest from "@/components/programs/pull-request"
import { diffName, type PullRequest as Pull, PULL_REQUESTS } from "@/lib/content"
import { close, type Desk, find, front, minimise, minimiseAll, place, show, startWith, tidy, toggleMaximised, type WindowId } from "@/lib/desk"

// For fun, so nobody downloads them without opening them.
const Minesweeper = lazy(() => import("@/components/programs/minesweeper"))
const Paint = lazy(() => import("@/components/programs/paint"))

/** Keeps a program that fails to download inside its own window. */
class Contained extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() {
    return this.state.failed ? <p>This program could not be loaded. Check the connection and reload the page.</p> : this.props.children
  }
}

/** Starts with its window's first opening and then stays, so that closing the window loses nothing. */
function OnDemand({ open, children }: { open: boolean; children: ReactNode }) {
  const [wanted, setWanted] = useState(open)
  if (open && !wanted) setWanted(true)
  return (
    wanted && (
      <Contained>
        <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
      </Contained>
    )
  )
}

const PROGRAMS: WindowSpec[] = [
  { id: "prompt", name: "Command prompt", icon: "prompt", title: "Command prompt: minitui’s permission engine", heading: true, body: <Prompt /> },
  { id: "notepad", name: "Notepad", icon: "notepad", title: "Notepad", deskOnly: true, body: <Notepad /> },
]

const games = (desk: Desk): WindowSpec[] => [
  {
    id: "mines",
    name: "Minesweeper",
    icon: "mines",
    title: "Minesweeper",
    deskOnly: true,
    body: (
      <OnDemand open={find(desk, "mines") !== undefined}>
        <Minesweeper />
      </OnDemand>
    ),
  },
  {
    id: "paint",
    name: "Paint",
    icon: "paint",
    title: "Paint",
    deskOnly: true,
    body: (
      <OnDemand open={find(desk, "paint") !== undefined}>
        <Paint />
      </OnDemand>
    ),
  },
]

/** Keyed, so that another pull request starts at its top. */
const pullWindow = (pr: Pull): WindowSpec => ({
  id: "pull",
  name: `PR #${pr.number}`,
  icon: "pulls",
  title: `${pr.org}/${pr.repo} #${pr.number}`,
  heading: true,
  deskOnly: true,
  body: <PullRequest key={diffName(pr)} pr={pr} />,
})

type BlogLink = { href: string; name: string }

const blogWindow = ({ href, name }: BlogLink): WindowSpec => ({
  id: "post",
  name,
  icon: "blog",
  title: name,
  deskOnly: true,
  body: <BlogPage key={href} href={href} />,
})

type Props = {
  home: boolean
  /** Everything the portfolio has, including windows that are on another page. */
  portfolio: Entry[]
  /** The windows of this page. */
  windows: WindowSpec[]
  /** The ones that start open, from back to front. */
  open: WindowId[]
}

export default function Desktop({ home, portfolio, windows, open }: Props) {
  const ready = useReady()
  const [desk, setDesk] = useState<Desk>(() => startWith(open))
  const [pull, setPull] = useState<Pull>()
  const [blogLink, setBlogLink] = useState<BlogLink>()
  const active = front(desk)
  // On small screens this is the reading order, and the prompt comes right after the pull requests.
  const at = windows.findIndex((spec) => spec.id === "pulls") + 1 || windows.length
  const all = [...windows.slice(0, at), ...(pull ? [pullWindow(pull)] : []), ...PROGRAMS, ...windows.slice(at), ...(blogLink ? [blogWindow(blogLink)] : []), ...games(desk)]
  const entries = (specs: WindowSpec[]): Entry[] => specs.map(({ id, name, icon }) => ({ id, name, icon, href: `#${id}` }))

  const showAndFocus = (id: string) => {
    flushSync(() => setDesk((now) => show(now, id)))
    if (!isDesk()) return
    const win = document.getElementById(id)
    // Where a window is for typing, typing can start at once. An open question comes before that.
    const field = win?.querySelector<HTMLElement>("[data-no], [data-start-here]")
    ;(field ?? win)?.focus()
  }

  /** Focus goes to the next window, or to the Start button on an empty desk, and never gets lost. */
  const leave = (next: (now: Desk) => Desk) => {
    let after: string | undefined
    flushSync(() =>
      setDesk((now) => {
        const then = next(now)
        after = front(then)
        return then
      }),
    )
    document.getElementById(after ?? "start")?.focus()
  }

  const pickTask = (id: string) => (id === active ? leave((now) => minimise(now, id)) : showAndFocus(id))

  const newNote = () => showAndFocus("notepad")
  const hideAll = () => leave(minimiseAll)

  /**
   * A plain click on a pull request or a page of the blog opens it here, and the other windows stay. With a key held
   * down, or on a small screen, the browser follows the link.
   */
  const openHere = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null
    if (!link || !isDesk() || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const pr = PULL_REQUESTS.find((one) => diffName(one) === link.getAttribute("data-pull"))
    if (pr) {
      // A new object each time, so that a change that could not be loaded is tried again.
      setPull({ ...pr })
      showAndFocus("pull")
    } else if (home && !link.target && /^\/blog(\/|$)/.test(link.getAttribute("href") ?? "")) {
      setBlogLink({ href: link.pathname, name: link.innerText.trim() })
      showAndFocus("post")
    } else if (home && link.getAttribute("href") === "/") {
      // The author's name in a post leads home, which is here.
      showAndFocus("about")
    } else return
    event.preventDefault()
  }

  // A link to a window, or to something inside one, opens that window.
  useHashTarget((target) => {
    const win = document.getElementById(target)?.closest("[data-window]")
    if (win) showAndFocus(win.id)
  })

  return (
    <div className="desk">
      <ContextMenu.Root modal={false}>
        <ContextMenu.Trigger asChild disabled={!ready}>
          <nav aria-label="Desktop" className="desk-only icons">
            {[...portfolio, ...entries(PROGRAMS)].map(({ id, name, icon, href }) => (
              <a key={id} href={href} className="shortcut" draggable={false}>
                <Icon name={icon} className="size-8" />
                <span>{name}</span>
              </a>
            ))}
          </nav>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content
            className="menu"
            // What was chosen may have moved the focus already.
            onCloseAutoFocus={(event) => document.activeElement !== document.body && event.preventDefault()}
          >
            <ContextMenu.Item className="item" disabled={desk.length === 0} onSelect={() => setDesk(tidy)}>
              Tidy windows
            </ContextMenu.Item>
            <ContextMenu.Item className="item" disabled={!active} onSelect={hideAll}>
              Minimise all windows
            </ContextMenu.Item>
            <ContextMenu.Separator className="rule" />
            <ContextMenu.Item className="item" onSelect={newNote}>
              Open Notepad
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>

      <main id="main" onClick={openHere}>
        {all.map((spec) => (
          <Window
            key={spec.id}
            spec={spec}
            win={find(desk, spec.id)}
            layer={desk.findIndex((win) => win.id === spec.id) + 1}
            active={spec.id === active}
            ready={ready}
            onRaise={() => spec.id !== active && setDesk((now) => show(now, spec.id))}
            onMinimise={() => leave((now) => minimise(now, spec.id))}
            onMaximise={() => setDesk((now) => toggleMaximised(now, spec.id))}
            onClose={() => leave((now) => close(now, spec.id))}
            onPlace={(rect) => setDesk((now) => place(now, spec.id, rect))}
          />
        ))}
      </main>

      <section aria-label="Task bar" className="desk-only taskbar">
        <StartMenu
          portfolio={portfolio}
          programs={entries([...PROGRAMS, ...games(desk)])}
          ready={ready}
          onTidy={desk.length > 0 ? () => setDesk(tidy) : undefined}
          onMinimiseAll={active ? hideAll : undefined}
        />
        <nav aria-label="Open windows" className="tasks">
          {/* In the order of the desktop, so that a button does not jump when its window comes forward. */}
          {all.filter(({ id }) => find(desk, id)).map(({ id, name, icon }) => (
            <button
              key={id}
              type="button"
              className="task"
              title={name}
              aria-pressed={id === active}
              disabled={!ready}
              onClick={() => pickTask(id)}
            >
              <Icon name={icon} />
              <span className="truncate">{name}</span>
              {find(desk, id)?.minimised && <span className="sr-only"> (minimised)</span>}
            </button>
          ))}
        </nav>
        <Clock />
      </section>
    </div>
  )
}
