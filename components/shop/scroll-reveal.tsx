"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * Reveals `[data-reveal]` sections as they come into view.
 *
 * Mounted once in the shop layout, it uses the same IntersectionObserver
 * approach already used for the product page's sticky bar — no library, and no
 * per-section client component. The CSS lives in globals.css and is scoped to
 * `html.motion-ready`, which is set here, so:
 *
 *   - nothing is hidden unless this component is running, and
 *   - nothing is hidden at all when the visitor prefers reduced motion.
 *
 * Sections already on screen when the page loads are marked revealed *before*
 * the hidden state is switched on, so the first paint is never taken back.
 * Reveals are one-shot: a section that has arrived stays put.
 */
export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (targets.length === 0) return

    const pending: HTMLElement[] = []
    for (const el of targets) {
      const rect = el.getBoundingClientRect()
      // Anything the visitor can already see keeps the state it painted in.
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add("is-revealed")
      else pending.push(el)
    }

    const root = document.documentElement
    root.classList.add("motion-ready")

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-revealed")
          io.unobserve(entry.target)
        }
      },
      // A small bottom inset means a section starts moving just after its top
      // edge appears, rather than the instant a single pixel does.
      { rootMargin: "0px 0px -8% 0px", threshold: 0.04 },
    )
    pending.forEach((el) => io.observe(el))

    // Targets that appear after this pass — product tiles remount whenever the
    // catalogue is filtered or sorted — have to be picked up too. Without this
    // they would keep the hidden state the CSS gives every `[data-reveal]` and
    // never be told to reveal, i.e. a filter change would empty the grid.
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue
          const found = node.matches("[data-reveal]") ? [node] : []
          found.push(...node.querySelectorAll<HTMLElement>("[data-reveal]"))
          for (const el of found) {
            if (!el.classList.contains("is-revealed")) io.observe(el)
          }
        }
      }
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      root.classList.remove("motion-ready")
    }
  }, [pathname])

  return null
}
