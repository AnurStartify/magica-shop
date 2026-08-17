"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingBag } from "lucide-react"
import { useCart } from "./cart-provider"
import { RegionPill } from "./region-switcher"
import { Wordmark } from "./brand"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
]

export function SiteHeader() {
  const { count, openCart } = useCart()
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:h-[70px] md:px-6">
        <Link href="/" aria-label="MAGICA home">
          <Wordmark className="text-xl md:text-[1.35rem]" />
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-sm font-medium tracking-wide transition-colors hover:text-foreground",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.label}
                {active && <span className="absolute -bottom-1.5 left-0 h-px w-full bg-accent" />}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <RegionPill />
          <button
            onClick={openCart}
            className="relative grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-secondary"
            aria-label={`Open bag, ${count} items`}
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground tabular-nums">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
