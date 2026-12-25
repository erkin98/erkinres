"use client"

import { type PointerEvent, useEffect, useRef, useState } from "react"
import { fill, line, type Point, rectangle } from "@/lib/paint"

const WIDTH = 480
const HEIGHT = 300
const UNDO_STEPS = 20

const TOOLS = ["Pencil", "Brush", "Eraser", "Line", "Rectangle", "Fill"] as const
type Tool = (typeof TOOLS)[number]

type Colour = readonly [number, number, number]
const COLOURS: Record<string, Colour> = {
  Black: [0, 0, 0],
  Grey: [128, 128, 128],
  White: [255, 255, 255],
  Red: [220, 0, 0],
  Orange: [255, 128, 0],
  Yellow: [255, 230, 0],
  Green: [0, 128, 0],
  Teal: [0, 128, 128],
  Blue: [0, 0, 220],
  Purple: [128, 0, 128],
  Pink: [255, 128, 192],
  Brown: [128, 64, 0],
}
const css = ([r, g, b]: Colour) => `rgb(${r} ${g} ${b})`
const WHITE: Colour = [255, 255, 255]
const THICKNESS: Record<Tool, number> = { Pencil: 1, Brush: 6, Eraser: 16, Line: 2, Rectangle: 2, Fill: 0 }

export default function Paint() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>("Pencil")
  const [colour, setColour] = useState("Black")
  const [undo, setUndo] = useState<readonly ImageData[]>([])

  const context = () => canvas.current?.getContext("2d", { willReadFrequently: true })
  const snapshot = () => context()?.getImageData(0, 0, WIDTH, HEIGHT)

  const wipe = () => {
    const picture = context()
    if (!picture) return
    picture.fillStyle = css(WHITE)
    picture.fillRect(0, 0, WIDTH, HEIGHT)
  }

  useEffect(wipe, [])

  const remember = (before: ImageData) => setUndo((now) => [...now.slice(1 - UNDO_STEPS), before])

  const takeBack = () => {
    const last = undo.at(-1)
    if (!last) return
    context()?.putImageData(last, 0, 0)
    setUndo(undo.slice(0, -1))
  }

  const clear = () => {
    const before = snapshot()
    if (before) remember(before)
    wipe()
  }

  const save = () =>
    canvas.current?.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "drawing.png"
      link.click()
      URL.revokeObjectURL(link.href)
    })

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const picture = context()
    const before = snapshot()
    if (event.button !== 0 || !event.isPrimary || !picture || !before) return
    event.preventDefault()
    const paper = event.currentTarget
    const ink = tool === "Eraser" ? WHITE : (COLOURS[colour] ?? WHITE)

    const point = ({ clientX, clientY }: { clientX: number; clientY: number }): Point => {
      const box = paper.getBoundingClientRect()
      return {
        x: Math.floor(((clientX - box.x) * WIDTH) / box.width),
        y: Math.floor(((clientY - box.y) * HEIGHT) / box.height),
      }
    }
    const draw = (points: readonly Point[]) => {
      const size = THICKNESS[tool]
      picture.fillStyle = css(ink)
      for (const { x, y } of points) picture.fillRect(x - Math.floor(size / 2), y - Math.floor(size / 2), size, size)
    }

    remember(before)
    const start = point(event)
    if (tool === "Fill") {
      const image = snapshot()
      if (!image) return
      fill(image, start, ink)
      return picture.putImageData(image, 0, 0)
    }

    let last = start
    draw([start])
    const onMove = (next: globalThis.PointerEvent) => {
      if (tool === "Line" || tool === "Rectangle") {
        picture.putImageData(before, 0, 0)
        return draw((tool === "Line" ? line : rectangle)(start, point(next)))
      }
      // Every position since the last event, so that quick strokes stay round.
      const passed = next.getCoalescedEvents?.() ?? []
      for (const at of (passed.length > 0 ? passed : [next]).map(point)) {
        draw(line(last, at))
        last = at
      }
    }
    paper.setPointerCapture(event.pointerId)
    paper.addEventListener("pointermove", onMove)
    paper.addEventListener("lostpointercapture", () => paper.removeEventListener("pointermove", onMove), { once: true })
  }

  return (
    <div className="paint">
      <div role="group" aria-label="Tools" className="tools">
        {TOOLS.map((name) => (
          <button key={name} type="button" className="btn small" aria-pressed={name === tool} onClick={() => setTool(name)}>
            {name}
          </button>
        ))}
        <button type="button" className="btn small" aria-disabled={undo.length === 0} onClick={takeBack}>
          Undo
        </button>
        <button type="button" className="btn small" onClick={clear}>
          Clear
        </button>
        <button type="button" className="btn small" onClick={save}>
          Save picture
        </button>
      </div>
      <div className="paper sunk scroll">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label="Your drawing" onPointerDown={onPointerDown} />
      </div>
      <div role="group" aria-label="Colours" className="colours">
        {Object.entries(COLOURS).map(([name, value]) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={name === colour}
            style={{ background: css(value) }}
            onClick={() => setColour(name)}
          />
        ))}
      </div>
    </div>
  )
}
