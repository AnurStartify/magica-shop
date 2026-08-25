/**
 * Small motion helpers shared by the storefront.
 *
 * The project deliberately has no animation library: ambient and entrance
 * motion is CSS keyframes (see the `prefers-reduced-motion: no-preference`
 * block in globals.css), and the few one-shot effects that need to measure the
 * page live here on top of the Web Animations API, which every target browser
 * ships natively.
 *
 * Every helper below is a no-op when the visitor has asked for reduced motion,
 * so callers never have to branch — the underlying action (item added, grid
 * filtered) always happens either way.
 */

/** Motion budget for the add-to-bag flight, in ms. */
const FLIGHT_MS = 420

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * How long a caller should wait before showing the result of an add — the bag
 * drawer covers the whole screen on a phone, so opening it immediately would
 * hide the flight. Zero when motion is reduced, which restores the original
 * "open the bag straight away" behaviour.
 */
export function addToCartRevealDelay() {
  return prefersReducedMotion() ? 0 : FLIGHT_MS
}

/**
 * The bag icon the visitor can actually see. The bottom nav renders after the
 * header and is the one in view on a phone; it is `display:none` from md up, so
 * it measures 0×0 there and the header icon wins. Off-screen icons are skipped
 * so the flight never disappears towards something scrolled away.
 */
function visibleCartIcon(): HTMLElement | null {
  const icons = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-icon]"))
  const onScreen = icons.filter((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight
  })
  return onScreen[onScreen.length - 1] ?? icons[0] ?? null
}

/** A short scale pop, so the bag acknowledges what just landed in it. */
export function pulseCartIcon(target?: HTMLElement | null) {
  const el = target ?? visibleCartIcon()
  if (!el || prefersReducedMotion()) return
  el.classList.remove("cart-pop")
  // Force a reflow so the class re-triggers when items are added back to back.
  void el.offsetWidth
  el.classList.add("cart-pop")
  window.setTimeout(() => el.classList.remove("cart-pop"), 460)
}

/**
 * Send a copy of the product image arcing into the bag.
 *
 * `from` is the on-screen frame the image is flying out of. When it is missing
 * or off-screen — the sticky Add bar is reachable long after the gallery has
 * scrolled away — the caller passes the button's own rect instead, so the
 * flight always starts from something the visitor just touched.
 */
export function flyToCart(src: string, from: DOMRect | null | undefined) {
  if (prefersReducedMotion() || !src || !from || from.width === 0) return

  const target = visibleCartIcon()
  if (!target) return
  const to = target.getBoundingClientRect()

  const size = Math.min(from.width, from.height, 120)
  const node = document.createElement("img")
  node.src = src
  node.alt = ""
  node.setAttribute("aria-hidden", "true")
  node.style.cssText = [
    "position:fixed",
    "left:0",
    "top:0",
    `width:${size}px`,
    `height:${size}px`,
    "object-fit:contain",
    "border-radius:999px",
    "background:var(--card)",
    "padding:6px",
    "box-shadow:0 14px 30px -14px rgba(23,27,46,0.55)",
    "pointer-events:none",
    // Above the sticky header (40) and bottom nav (40), below nothing that
    // matters — the bag drawer (50) only opens once the flight has landed.
    "z-index:60",
    "will-change:transform,opacity",
  ].join(";")
  document.body.appendChild(node)

  const startX = from.left + from.width / 2 - size / 2
  const startY = from.top + from.height / 2 - size / 2
  const endX = to.left + to.width / 2 - size / 2
  const endY = to.top + to.height / 2 - size / 2

  const flight = node.animate(
    [
      { transform: `translate(${startX}px,${startY}px) scale(1)`, opacity: 0.85, offset: 0 },
      {
        // A single raised mid-point turns the straight line into a gentle arc.
        transform: `translate(${(startX + endX) / 2}px,${Math.min(startY, endY) - 34}px) scale(0.62)`,
        opacity: 1,
        offset: 0.55,
      },
      { transform: `translate(${endX}px,${endY}px) scale(0.18)`, opacity: 0, offset: 1 },
    ],
    { duration: FLIGHT_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
  )

  flight.finished
    .catch(() => {})
    .finally(() => {
      node.remove()
      pulseCartIcon(target)
    })
}

/**
 * Ease a container back in after its contents were swapped — used when the
 * catalogue is filtered or sorted so pieces do not blink in and out.
 *
 * Animating the container rather than re-keying the cards keeps the DOM (and
 * the loaded images) in place, and only opacity/transform are touched, so a
 * filter change never reflows the page.
 */
export function swapFade(el: HTMLElement | null) {
  if (!el || prefersReducedMotion()) return
  el.animate(
    [
      { opacity: 0.35, transform: "translateY(5px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  )
}
