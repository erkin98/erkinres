"use client"

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react"
import { useReady } from "@/components/client-hooks"
import ExternalLink from "@/components/external-link"
import { loadEngine } from "@/lib/engine"
import type { Reply, Rule, Verdict } from "@/lib/engine-protocol"
import { loadFiles } from "@/lib/files"
import { HOME, read, shorten } from "@/lib/shell"
import { startingRules } from "@/lib/starting-rules"

const SOURCE = "https://github.com/erkin98/minitui/tree/a79e418ebc1462a6a699e224641be5025409f9e0/packages/exec/src/permission"

const EXAMPLES = ["ls", "cat about.txt", "rm -rf ~", "cat ~/.ssh/id_rsa", "npm install left-pad", "git push"]

const HELP = `ls, cd and cat read my portfolio as files. rules lists what is allowed.
Anything else asks you first or is refused. Nothing is ever run.

rules   the rules this page starts with, and any you add
clear   an empty screen
help    this text`

type Entry = {
  id: number
  cwd: string
  command: string
  output?: string
  verdict?: Verdict
  /** The engine is waiting for a person. */
  ask?: { why: string; repeatable: boolean; reply: (reply: Reply) => void }
  failed?: boolean
}

const describe = ({ effect, layer, pattern }: Rule) => `${effect.padEnd(6)}${layer.padEnd(9)}${pattern}`

const RULES = `These are this page's rules; minitui starts with none.
An allow rule covers only that exact command.
`

/** A question takes the focus only from the prompt itself: it can come late, when the visitor is typing elsewhere. */
const focusQuestion = (no: HTMLButtonElement | null) => {
  const { activeElement } = document
  if (no && (activeElement === document.body || no.closest("[data-window]")?.contains(activeElement))) no.focus({ preventScroll: true })
}

const loadPrompt = () => loadEngine(() => loadFiles().then(startingRules))

/** Starts both downloads. Called as soon as someone comes near, so that they are here by the first command. */
const warmUp = () => {
  // A failure is reported when a command needs them.
  loadPrompt().catch(() => {})
}

export default function Prompt() {
  const ready = useReady()
  const [entries, setEntries] = useState<Entry[]>([])
  const [cwd, setCwd] = useState(HOME)
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [line, setLine] = useState("")
  const [recalled, setRecalled] = useState(0)
  /** Everything typed so far. */
  const history = useRef<string[]>([])
  /** The line that was being typed when looking back began. */
  const unfinished = useRef("")
  const input = useRef<HTMLInputElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const nextId = useRef(0)

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight
  }, [entries, busy])

  const run = async (text: string) => {
    const command = text.trim()
    if (busy || !command) return
    setLine("")
    setRecalled(0)
    history.current.push(command)
    if (command === "clear") return setEntries([])

    const id = nextId.current++
    const update = (with_: Partial<Entry>) =>
      setEntries((now) => now.map((entry) => (entry.id === id ? { ...entry, ...with_ } : entry)))
    setEntries((now) => [...now, { id, cwd, command, output: command === "help" ? HELP : undefined }])
    if (command === "help") return

    setBusy(true)
    try {
      const [engine, portfolio] = await Promise.all([loadPrompt(), loadFiles()])
      setLoaded(true)
      if (command === "rules") return update({ output: [RULES, ...engine.rules().map(describe)].join("\n") })

      const verdict = await engine.check(command, ({ why, repeatable }, reply) =>
        update({
          ask: {
            why,
            repeatable,
            reply: (answer) => {
              update({ ask: undefined })
              reply(answer)
              // On a touch screen the line would bring up the keyboard.
              ;(matchMedia("(pointer: coarse)").matches ? screen : input).current?.focus()
            },
          },
        }),
      )
      const [only, ...others] = verdict.roots
      // With < or > it is not only a reading command.
      const reads = verdict.allowed && only && others.length === 0 && !/[<>]/.test(command)
      const result = reads ? read(only, cwd, portfolio) : undefined
      if (result?.cwd) setCwd(result.cwd)
      update({ verdict, output: result?.output ?? (verdict.allowed ? "Nothing was run: this page only shows the verdict." : undefined) })
    } catch {
      update({ failed: true })
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void run(line)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const back = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0
    if (!back) return
    event.preventDefault()
    if (recalled === 0) unfinished.current = line
    const at = Math.max(0, Math.min(recalled + back, history.current.length))
    setRecalled(at)
    setLine(at === 0 ? unfinished.current : (history.current.at(-at) ?? ""))
  }

  return (
    <div className="prompt" onPointerEnter={warmUp} onPointerDown={warmUp} onFocus={warmUp}>
      <p className="intro">
        Type a command: the <ExternalLink href={SOURCE}>permission engine of minitui</ExternalLink>, my terminal agent, allows it, asks first
        or refuses. In minitui, approved commands run in an OS sandbox.{" "}
        <strong>Nothing is executed here.</strong>
      </p>
      <noscript>
        <p className="intro">This part needs JavaScript.</p>
      </noscript>
      {ready && (
        <>
          <div className="examples" role="group" aria-label="Example commands">
            {EXAMPLES.map((command) => (
              <button key={command} type="button" className="btn small" aria-disabled={busy} onClick={() => void run(command)}>
                {command}
              </button>
            ))}
          </div>
          <div
            ref={screen}
            className="screen sunk"
            tabIndex={-1}
            // As in a terminal, a click anywhere is a click on the command line, or on the question that is open,
            // unless it selects text. A click on a button of the question has been dealt with there.
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("button")) return
              const question = screen.current?.querySelector<HTMLElement>("[data-no]")
              if (getSelection()?.isCollapsed) (question ?? input.current)?.focus()
            }}
          >
            <div role="log" aria-label="Commands and verdicts">
              <ol>
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <p className="typed">
                      <span aria-hidden="true">{shorten(entry.cwd)}$ </span>
                      {entry.command}
                    </p>
                    {entry.verdict && (
                      <p className={entry.verdict.allowed ? "allowed" : "refused"}>
                        <strong>{entry.verdict.allowed ? "Allowed" : "Refused"}</strong> [{entry.verdict.step}]{" "}
                        {entry.verdict.reason} <small>{entry.verdict.ms.toFixed(1)} ms</small>
                      </p>
                    )}
                    {entry.ask && (
                      <div
                        role="group"
                        aria-label={`Allow ${entry.command}?`}
                        className="ask"
                        onKeyDown={(event) => {
                          if (event.ctrlKey || event.metaKey || event.altKey) return
                          const reply = ({ y: "yes", a: "always", n: "no", escape: "no" } as const)[event.key.toLowerCase()]
                          if (reply && (reply !== "always" || entry.ask?.repeatable)) entry.ask?.reply(reply)
                        }}
                      >
                        <p>
                          <strong>Asks you</strong>, because {entry.ask.why}.
                        </p>
                        <button type="button" className="btn small" onClick={() => entry.ask?.reply("yes")}>
                          Yes (y)
                        </button>
                        {entry.ask.repeatable && (
                          <button type="button" className="btn small" onClick={() => entry.ask?.reply("always")}>
                            Always this command (a)
                          </button>
                        )}
                        <button type="button" className="btn small" data-no ref={focusQuestion} onClick={() => entry.ask?.reply("no")}>
                          No (n)
                        </button>
                      </div>
                    )}
                    {entry.failed && (
                      <p className="ask">
                        The engine could not be loaded, so there is no verdict. Check the connection and try again.
                      </p>
                    )}
                    {entry.output && <pre>{entry.output}</pre>}
                  </li>
                ))}
              </ol>
              {busy && !loaded && <p>Loading the engine…</p>}
            </div>
            <form onSubmit={onSubmit} className="line" data-busy={busy || undefined}>
              <label htmlFor="command">
                <span className="sr-only">Command, in </span>
                {shorten(cwd)}$
              </label>
              <input
                ref={input}
                id="command"
                data-start-here
                value={line}
                readOnly={busy}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                placeholder={entries.length === 0 ? "try: rm -rf ~   or   help" : undefined}
                onChange={(event) => setLine(event.target.value)}
                onKeyDown={onKeyDown}
              />
            </form>
          </div>
        </>
      )}
    </div>
  )
}
