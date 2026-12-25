"use client"

import { useEffect, useState } from "react"

const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Baku", hour: "2-digit", minute: "2-digit" })
const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Baku", dateStyle: "full" })

/** The time where I work, for anyone planning a call. */
export default function Clock() {
  const [now, setNow] = useState<Date>()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const date = new Date()
      setNow(date)
      timer = setTimeout(tick, 60_000 - (date.getTime() % 60_000))
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  return (
    <p className="clock" title={now && `${day.format(now)}, Baku (UTC+4)`}>
      Baku <time dateTime={now?.toISOString()}>{now && time.format(now)}</time>
    </p>
  )
}
