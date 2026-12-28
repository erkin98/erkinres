import { useEffect, useEffectEvent, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { DESK } from "@/lib/desk-media"

const never = () => () => {}

/** False on the server and until React has taken over, so controls that need JavaScript can wait for it. */
export const useReady = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  )

export const isDesk = () => matchMedia(DESK).matches

/** Calls `show` with the #address in the URL: on load, on Back and Forward, and when a link to it is followed. */
export function useHashTarget(show: (id: string) => void) {
  const onTarget = useEffectEvent(show)

  useEffect(() => {
    const fromUrl = () => location.hash && onTarget(location.hash.slice(1))
    // Runs before the browser follows the link, so whatever it goes to is already on show.
    const fromClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null
      if (!link?.hash || link.pathname !== location.pathname) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = link.hash.slice(1)
      flushSync(() => onTarget(target))
      // On the desktop that is all. If the browser followed the link as well, it would move the focus a second time,
      // away from what the visitor has started to use.
      if (!isDesk() || !document.getElementById(target)?.closest("[data-window]")) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, "", link.hash)
    }
    // After this effect: React cannot show a window from inside one, and what is not on show cannot take the focus.
    const first = setTimeout(fromUrl)
    addEventListener("hashchange", fromUrl)
    document.addEventListener("click", fromClick)
    return () => {
      clearTimeout(first)
      removeEventListener("hashchange", fromUrl)
      document.removeEventListener("click", fromClick)
    }
  }, [])
}

/** Calls `act` when the desktop turns into an ordinary page, as it does when the visitor zooms in. */
export function useLeaveDesk(act: () => void) {
  const onLeave = useEffectEvent(act)

  useEffect(() => {
    const media = matchMedia(DESK)
    const onChange = () => !media.matches && onLeave()
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])
}
