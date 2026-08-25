"use client"

import { useEffect, useState } from "react"

/**
 * A media query as React state.
 *
 * Starts `false` on the server and on the first client render, then settles
 * once mounted — so it must only drive things that are not on screen at first
 * paint (the bag drawer's side, for example), never layout that would shift.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const update = () => setMatches(mql.matches)
    update()
    mql.addEventListener("change", update)
    return () => mql.removeEventListener("change", update)
  }, [query])

  return matches
}

/** Below Tailwind's `sm` breakpoint — a phone in portrait. */
export function useIsPhone() {
  return useMediaQuery("(max-width: 639px)")
}
