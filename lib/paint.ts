export type Point = { x: number; y: number }

/** Every pixel on a straight line, both ends included. Drawn without smoothing, so that fills have clean edges. */
export function line(from: Point, to: Point): Point[] {
  const dx = Math.abs(to.x - from.x)
  const dy = Math.abs(to.y - from.y)
  const steps = Math.max(dx, dy)
  return Array.from({ length: steps + 1 }, (_, i) => ({
    x: Math.round(from.x + ((to.x - from.x) * i) / (steps || 1)),
    y: Math.round(from.y + ((to.y - from.y) * i) / (steps || 1)),
  }))
}

export function rectangle(from: Point, to: Point): Point[] {
  const across = { x: to.x, y: from.y }
  const down = { x: from.x, y: to.y }
  return [...line(from, across), ...line(across, to), ...line(to, down), ...line(down, from)]
}

type Image = { data: Uint8ClampedArray; width: number; height: number }

/** Colours the area of one colour around a point, in place: `image` is a copy that the caller made. */
export function fill({ data, width, height }: Image, { x, y }: Point, colour: readonly [number, number, number]): void {
  if (x < 0 || y < 0 || x >= width || y >= height) return
  const pixels = new Uint32Array(data.buffer, data.byteOffset, width * height)
  const paint = new Uint32Array(new Uint8ClampedArray([...colour, 255]).buffer)[0]
  const old = pixels[y * width + x]
  if (paint === undefined || old === paint) return
  const queue = [y * width + x]
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    if (pixels[at] !== old) continue
    pixels[at] = paint
    const column = at % width
    if (column > 0) queue.push(at - 1)
    if (column < width - 1) queue.push(at + 1)
    if (at >= width) queue.push(at - width)
    if (at < width * (height - 1)) queue.push(at + width)
  }
}
