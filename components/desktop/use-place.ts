import { type KeyboardEvent, type PointerEvent, type SyntheticEvent, useState } from "react"
import { isDesk } from "@/components/client-hooks"
import { type Edge, move, type Rect, resize } from "@/lib/desk"

type Change = (from: Rect, dx: number, dy: number, area: { w: number; h: number }) => Rect
type ArrowMode = { kind: "move" | "size"; before: Rect | undefined }

const STEP = 16
const ARROWS: Record<string, [dx: number, dy: number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
}

/**
 * For the parts that are pulled. A press would otherwise start selecting text, in the windows behind too, and Safari
 * then drags that text instead of the window. This also stops the press from giving focus, so `pull` does.
 */
export const noSelection = (event: SyntheticEvent) => event.preventDefault()

/**
 * For what the title bar does. On the ordinary page it is only a heading. And React sends it the events of the window's
 * menu too, although that menu is not inside it.
 */
export const onBar =
  <E extends SyntheticEvent<HTMLElement>>(act: (event: E) => void) =>
  (event: E) => {
    const { target, currentTarget } = event
    if (isDesk() && target instanceof Element && currentTarget.contains(target) && !target.closest("button")) act(event)
  }

const area = () => ({ w: innerWidth, h: document.getElementById("main")?.clientHeight ?? innerHeight })

function measure(id: string): Rect | undefined {
  const box = document.getElementById(id)?.getBoundingClientRect()
  return box && { x: box.x, y: box.y, w: box.width, h: box.height }
}

/** Moving and resizing one window: by pulling it, or with the arrow keys after choosing Move or Size in its menu. */
export function usePlace(id: string, rect: Rect | undefined, onPlace: (rect: Rect | undefined) => void) {
  const [arrows, setArrows] = useState<ArrowMode>()

  const pull = (event: PointerEvent<HTMLElement>, change: Change) => {
    if (event.button !== 0 || !event.isPrimary) return
    const from = measure(id)
    if (!from) return
    document.getElementById(id)?.focus()
    const handle = event.currentTarget
    const { clientX, clientY, pointerId } = event
    const limits = area()
    let at = { x: clientX, y: clientY }
    const onMove = (next: globalThis.PointerEvent) => {
      if (next.clientX === at.x && next.clientY === at.y) return
      at = { x: next.clientX, y: next.clientY }
      onPlace(change(from, at.x - clientX, at.y - clientY, limits))
    }
    handle.setPointerCapture(pointerId)
    handle.addEventListener("pointermove", onMove)
    // The last movement can arrive only with the release.
    handle.addEventListener("pointerup", onMove)
    const stop = () => {
      handle.removeEventListener("pointermove", onMove)
      handle.removeEventListener("pointerup", onMove)
    }
    handle.addEventListener("lostpointercapture", stop, { once: true })
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!arrows) return
    const step = ARROWS[event.key]
    const from = measure(id)
    if (step && from) {
      onPlace(arrows.kind === "move" ? move(from, ...step, area()) : resize(from, "se", ...step, area()))
    } else if (event.key === "Escape") {
      onPlace(arrows.before)
      setArrows(undefined)
    } else if (event.key === "Enter" || event.key === "Tab") {
      setArrows(undefined)
      if (event.key === "Tab") return
    } else return
    event.preventDefault()
    event.stopPropagation()
  }

  return {
    arrows: arrows?.kind,
    startArrows: (kind: ArrowMode["kind"]) => setArrows({ kind, before: rect }),
    stopArrows: () => setArrows(undefined),
    onKeyDown,
    pullToMove: (event: PointerEvent<HTMLElement>) => pull(event, move),
    pullEdge: (edge: Edge) => (event: PointerEvent<HTMLElement>) =>
      pull(event, (from, dx, dy, limits) => resize(from, edge, dx, dy, limits)),
  }
}
