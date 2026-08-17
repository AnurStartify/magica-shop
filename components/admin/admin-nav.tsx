"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, ScrollText, Boxes, LogOut, Store } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Wordmark } from "@/components/shop/brand"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ScrollText },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
]

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/admin/login")
    router.refresh()
  }

  return (
    <aside className="flex shrink-0 flex-col border-border bg-card md:h-svh md:w-60 md:border-r">
      <div className="flex flex-col gap-1 border-b border-border px-5 py-5">
        <Wordmark className="text-lg" />
        <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Back office</span>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col md:overflow-visible">
        {LINKS.map((link) => {
          const active = pathname === link.href
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto hidden flex-col gap-2 border-t border-border p-3 md:flex">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Store className="size-4" />
          View storefront
        </Link>
        <div className="px-3 pt-2">
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
