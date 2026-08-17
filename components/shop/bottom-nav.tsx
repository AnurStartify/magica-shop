"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Sparkle, ShoppingBag } from "lucide-react"
import { useCart } from "./cart-provider"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()
  const { count, openCart } = useCart()

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-md md:hidden"
      aria-label="Mobile"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        <NavLink href="/" label="Home" active={isActive("/")}>
          <Home className="size-5" />
        </NavLink>
        <NavLink href="/products" label="Shop" active={isActive("/products")}>
          <Sparkle className="size-5" />
        </NavLink>
        <button
          onClick={openCart}
          className="relative flex flex-1 flex-col items-center gap-1 py-2.5 text-muted-foreground transition-colors"
          aria-label={`Bag, ${count} items`}
        >
          <span className="relative">
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground tabular-nums">
                {count}
              </span>
            )}
          </span>
          <span className="text-[11px] font-medium">Bag</span>
        </button>
      </div>
    </nav>
  )
}

function NavLink({
  href,
  label,
  active,
  children,
}: {
  href: string
  label: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />}
      {children}
      <span className="text-[11px] font-medium">{label}</span>
    </Link>
  )
}
