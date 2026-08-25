import type { ReactNode } from "react"

import { SiteHeader } from "@/components/shop/site-header"
import { SiteFooter } from "@/components/shop/site-footer"
import { CartDrawer } from "@/components/shop/cart-drawer"
import { ScrollReveal } from "@/components/shop/scroll-reveal"
import { Toaster } from "@/components/ui/sonner"

/**
 * The storefront shell.
 *
 * There is no fixed bottom navigation. Search and the bag live in the header at
 * every size, which is how luxury retail generally works, and the bar was
 * previously spending a quarter of itself on a shortcut to a search field that
 * was already permanently on screen on the page it linked to. Nothing was lost:
 * home, brands, collections, products and company are all in the header menu on
 * a phone, and the bag is one tap away in the header row.
 */
export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />

      <CartDrawer />
      <ScrollReveal />
      <Toaster position="top-center" />
    </div>
  )
}
