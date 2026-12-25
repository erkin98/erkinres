"use client"

import { type KeyboardEvent, useEffect, useRef, useState } from "react"
import { type Cell, type Game, MINES, minesLeft, newGame, open, SIDE, toggleFlag } from "@/lib/mines"

const NUMBERS = ["", "#0000e0", "#006000", "#b00000", "#000080", "#800000", "#005f5f", "#000000", "#505050"]

/** Where an arrow, Home or End goes from a cell. */
function target(key: string, at: number): number | undefined {
  const column = at % SIDE
  switch (key) {
    case "ArrowLeft":
      return column > 0 ? at - 1 : at
    case "ArrowRight":
      return column < SIDE - 1 ? at + 1 : at
    case "ArrowUp":
      return at >= SIDE ? at - SIDE : at
    case "ArrowDown":
      return at < SIDE * (SIDE - 1) ? at + SIDE : at
    case "Home":
      return at - column
    case "End":
      return at - column + SIDE - 1
  }
}

function describe(cell: Cell, over: boolean): string {
  if (over && cell.flag && !cell.mine) return "wrong flag"
  if (cell.flag) return "flag"
  if (over && cell.mine) return "mine"
  if (!cell.open) return "closed"
  return cell.near === 0 ? "empty" : `${cell.near} near`
}

const Mine = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path className="stroke-ink" strokeWidth="1.5" d="M8 1v14M1 8h14M3 3l10 10M13 3 3 13" />
    <circle cx="8" cy="8" r="4.500" className="fill-ink" />
    <path className="fill-light" d="M6 6h2v2H6z" />
  </svg>
)

const Flag = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path fill="#c00000" d="M8.500 2v7L3 5.500z" />
    <path className="fill-ink" d="M8 2h1.500v9H8zM5 11h7v1H5zM4 12h9v2H4z" />
  </svg>
)

/** Three places, as the counter has; the minus sign takes one. */
const digits = (value: number) => (value < 0 ? `-${String(-value).padStart(2, "0")}` : String(value).padStart(3, "0"))

const RESULT = { new: `${MINES} mines. Right-click or F sets a flag.`, playing: "", won: "You won", lost: "That was a mine" }

export default function Minesweeper() {
  const [game, setGame] = useState<Game>(newGame)
  const [seconds, setSeconds] = useState(0)
  const [flagging, setFlagging] = useState(false)
  const [current, setCurrent] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const over = game.state === "won" || game.state === "lost"

  useEffect(() => {
    if (game.state !== "playing") return
    const started = Date.now()
    const timer = setInterval(() => setSeconds(Math.min(999, Math.floor((Date.now() - started) / 1000))), 250)
    return () => clearInterval(timer)
  }, [game.state])

  const flag = (at: number) => setGame((now) => toggleFlag(now, at))
  const press = (at: number) => (flagging && !game.cells[at]?.open ? flag(at) : setGame((now) => open(now, at)))

  const restart = () => {
    setGame(newGame())
    setSeconds(0)
  }

  const onKeyDown = (event: KeyboardEvent, at: number) => {
    const next = target(event.key, at)
    if (next !== undefined) {
      setCurrent(next)
      grid.current?.querySelectorAll("button")[next]?.focus()
    } else if (event.key.toLowerCase() === "f") flag(at)
    else return
    event.preventDefault()
  }

  const cell = (at: number) => {
    const { [at]: it } = game.cells
    if (!it) return null
    const what = describe(it, over)

    return (
      <button
        key={at}
        type="button"
        role="gridcell"
        className={it.open ? "ground" : at === game.hit ? "ground hit" : over && it.mine && !it.flag ? "ground" : "tile"}
        aria-label={`Row ${Math.floor(at / SIDE) + 1}, column ${(at % SIDE) + 1}, ${what}`}
        tabIndex={at === current ? 0 : -1}
        style={{ color: it.open ? NUMBERS[it.near] : undefined }}
        onFocus={() => setCurrent(at)}
        onClick={() => press(at)}
        onContextMenu={(event) => {
          event.preventDefault()
          flag(at)
        }}
        onKeyDown={(event) => onKeyDown(event, at)}
      >
        {what === "flag" ? <Flag /> : what === "mine" ? <Mine /> : what === "wrong flag" ? "✕" : it.open && it.near > 0 ? it.near : null}
      </button>
    )
  }

  return (
    <div className="mines">
      <div className="score sunk">
        <p>
          <span className="sr-only">Mines left </span>
          <output className="digits">{digits(minesLeft(game))}</output>
        </p>
        <button type="button" className="btn small" onClick={restart}>
          New game
        </button>
        <p>
          <span className="sr-only">Seconds </span>
          <span className="digits">{digits(seconds)}</span>
        </p>
      </div>
      <div ref={grid} role="grid" aria-label="Minefield" className="field-of-mines sunk">
        {Array.from({ length: SIDE }, (_, row) => (
          <div key={row} role="row">
            {Array.from({ length: SIDE }, (_, column) => cell(row * SIDE + column))}
          </div>
        ))}
      </div>
      <button type="button" className="btn small" aria-pressed={flagging} onClick={() => setFlagging(!flagging)}>
        Set flags: {flagging ? "on" : "off"}
      </button>
      <p role="status" className="sb">
        {game.state === "won" ? `${RESULT.won} in ${seconds} ${seconds === 1 ? "second" : "seconds"}` : RESULT[game.state] || "Playing"}
      </p>
    </div>
  )
}
