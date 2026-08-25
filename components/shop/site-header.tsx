"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingBag, Search, Menu, X } from "lucide-react"

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useCart } from "./cart-provider"
import { PreferencesMenu } from "./preferences-menu"
import { useT } from "./preferences-provider"
import { Seal, Wordmark } from "./brand"
import { brandHref, getBrands } from "@/lib/brands"
import { cn } from "@/lib/utils"
import type { MessageKey } from "@/lib/i18n/dictionaries"

/**
 * The storefront header.
 *
 * One ivory row with nothing in it that competes with a photograph: line icons
 * only, no fills, and no coloured strip anywhere. The four doors are the literal
 * answer to the brief — which BRANDS exist, which COLLECTIONS, what PRODUCTS,
 * and who the COMPANY is.
 *
 * The labels are set in wide-tracked capitals because that is the seal's own
 * typography, unrolled. Repeating the mark's voice across the interface is what
 * stops the medallion reading as a sticker placed on a website.
 *
 * The identity here is TYPOGRAPHIC, not the seal. At 28px the ring type,
 * laurels and web address of the real mark turn to mud, so the header carries a
 * lockup for wayfinding and the footer carries the full seal as a signature —
 * which is how a medallion identity is normally resolved on the web.
 *
 * There is no fixed bottom bar on mobile: search and the bag stay in the header
 * at every size. Luxury retail rarely carries one, and it was previously
 * spending a quarter of itself on a shortcut to a field already on screen.
 */
const NAV: { href: string; key: MessageKey }[] = [
  { href: "/brands", key: "nav.brands" },
  { href: "/collections", key: "nav.collections" },
  { href: "/products", key: "nav.products" },
  { href: "/company", key: "nav.company" },
]

export function SiteHeader() {
  const { count, openCart } = useCart()
  const pathname = usePathname()
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Publish the real height so anything sticky beneath can stack on it.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const publish = () =>
      document.documentElement.style.setProperty("--header-h", `${Math.round(el.offsetHeight)}px`)
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The row condenses on scroll and gains its hairline. Nothing else moves.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [pathname])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      ref={ref}
      className={cn(
        "sticky top-0 z-40 bg-background/92 backdrop-blur-md transition-[border-color,height] duration-300",
        scrolled ? "border-b border-border" : "border-b border-transparent",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-6xl items-center gap-2 px-5 transition-[height] duration-300 md:px-8",
          scrolled ? "h-14 md:h-[3.5rem]" : "h-16 md:h-[4.75rem]",
        )}
      >
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                aria-label={t("nav.openMenu")}
                className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary/60 lg:hidden"
              >
                <Menu className="size-[1.05rem]" strokeWidth={1.5} />
              </button>
            }
          />
          <NavSheet onClose={() => setMenuOpen(false)} isActive={isActive} />
        </Sheet>

        {/* THE LOCKUP — the small-size cut of the seal, then the name.

            The mark alone would be wrong here. Premium Brand Trading is not a
            house anyone recognises from a coin yet, and a header has one job
            before it has any other: say whose shop this is. So the mark
            establishes the identity and the wordmark carries the wayfinding,
            which is the ordinary arrangement for a seal identity and the reason
            seals survive on the web at all.

            26px is deliberate restraint. The row is short and the mark is asked
            to sit in it, not to announce itself — the seal gets to be large
            exactly twice on a page, in the brand band and in the footer, and it
            only reads as premium in those two places if it has stayed quiet
            everywhere else. The gap is its clear space. Nothing may enter it.

            Below sm the wordmark is dropped and the mark stands alone. This is
            not a preference — measured at 375px the row needed 386px, and the
            thing that lost the argument was the right-hand edge of the bag
            button, which was being clipped to 27 of its 44 tap pixels. A header
            that cannot be tapped is worse than a header that cannot be read,
            and the mark is exactly the asset that exists so the name does not
            have to be spelled out at every size. The name is still on the page:
            in the footer signature, in the copyright line and in the title. */}
        <Link
          href="/"
          aria-label={t("header.home")}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 md:gap-3"
        >
          <Seal size={26} mdSize={30} />
          <Wordmark className="hidden text-[0.5625rem] sm:inline-block md:text-[0.625rem]" />
        </Link>

        <nav className="ml-12 hidden items-center gap-9 lg:flex" aria-label={t("nav.primary")}>
          {NAV.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                data-nav-item
                data-active={active ? "" : undefined}
                className={cn(
                  "relative py-1 text-eyebrow font-medium uppercase tracking-[0.16em] transition-colors hover:text-foreground",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {t(item.key)}
                {active && <span className="absolute -bottom-0.5 left-0 h-px w-full bg-accent" />}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 md:gap-1.5">
          <PreferencesMenu />

          <Link
            href="/products#search"
            aria-label={t("header.search")}
            className="grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary/60"
          >
            <Search className="size-[1.05rem]" strokeWidth={1.5} />
          </Link>

          <button
            onClick={openCart}
            className="-mr-1.5 grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary/60"
            aria-label={t("header.bag", {
              count,
              items: t(count === 1 ? "common.item" : "common.items"),
            })}
          >
            <span className="relative" data-cart-icon>
              <ShoppingBag className="size-[1.05rem]" strokeWidth={1.5} />
              {count > 0 && (
                <span className="absolute -right-2 -top-1.5 grid min-w-[17px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground tabular-nums">
                  {count}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}

/**
 * The menu sheet shows the hierarchy rather than a flat list: Brands, then each
 * live brand indented beneath it. One brand is two lines; four brands is the
 * same component. This is the surface later navigation ideas land on, so it is
 * a plain list of rows and not a bespoke mega-menu.
 */
function NavSheet({
  onClose,
  isActive,
}: {
  onClose: () => void
  isActive: (href: string) => boolean
}) {
  const t = useT()
  const brands = getBrands()

  return (
    <SheetContent
      side="left"
      showCloseButton={false}
      className="w-[86vw] max-w-sm gap-0 overflow-y-auto bg-background p-0"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <SheetTitle className="text-eyebrow font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {t("nav.menu")}
        </SheetTitle>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
        >
          <X className="size-[1.15rem]" strokeWidth={1.5} />
        </button>
      </div>

      <nav className="px-5 pb-8" aria-label={t("nav.primary")}>
        {NAV.map((item) => (
          <div key={item.href} className="border-t border-border">
            <Link
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex min-h-14 items-center font-serif text-subhead font-normal",
                isActive(item.href) ? "text-foreground" : "text-foreground/85",
              )}
            >
              {t(item.key)}
            </Link>

            {item.href === "/brands" && (
              <ul className="-mt-1 pb-3">
                {brands.map((brand) => (
                  <li key={brand.id}>
                    <Link
                      href={brandHref(brand)}
                      onClick={onClose}
                      className="flex min-h-11 items-center text-eyebrow font-medium uppercase tracking-[0.2em] text-gold-ink"
                    >
                      {brand.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
    </SheetContent>
  )
}
