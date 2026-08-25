import type { ReactNode } from "react"

import { SiteHeader } from "@/components/shop/site-header"
import { SiteFooter } from "@/components/shop/site-footer"
import { CartDrawer } from "@/components/shop/cart-drawer"
import { ScrollReveal } from "@/components/shop/scroll-reveal"
import { Toaster } from "@/components/ui/sonner"

/**
 * The review shell for /variation.
 *
 * It used to carry a `.midnight` class, which repointed `--surface-dark` from
 * obsidian to plum for this route only — that was the entire mechanism by which
 * the colour candidate could be compared against the live site. The candidate
 * was approved, so plum moved into `:root` (app/globals.css) and the class was
 * deleted. This wrapper is now identical to `app/(shop)/layout.tsx`, which is
 * the point: the two routes render the same page under the same shell.
 *
 * It survives only because a route outside the `(shop)` group needs its own
 * layout to get a header and a footer at all. Delete this directory and the
 * alias with it whenever the review link is no longer needed.
 */
export default function VariationLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />

      <CartDrawer />
      <ScrollReveal />
      <Toaster position="top-center" />
    </div>
  )
}
