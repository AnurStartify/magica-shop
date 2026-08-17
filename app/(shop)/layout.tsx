import type { ReactNode } from "react"
import Link from "next/link"
import { SiteHeader } from "@/components/shop/site-header"
import { BottomNav } from "@/components/shop/bottom-nav"
import { CartDrawer } from "@/components/shop/cart-drawer"
import { Wordmark } from "@/components/shop/brand"
import { Toaster } from "@/components/ui/sonner"

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      <footer className="border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3 md:px-6">
          <div>
            <Wordmark className="text-xl text-primary-foreground" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
              A premium themed home &amp; lifestyle shop. Everyday things, made with a little wonder.
            </p>
          </div>
          <div className="text-sm">
            <h3 className="font-serif text-base text-accent">Explore</h3>
            <ul className="mt-3 space-y-2 text-primary-foreground/70">
              <li>
                <Link href="/products" className="hover:text-primary-foreground">
                  Shop all
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-primary-foreground">
                  Your bag
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-primary-foreground">
                  Back office
                </Link>
              </li>
            </ul>
          </div>
          <div className="text-sm">
            <h3 className="font-serif text-base text-accent">Delivery &amp; payment</h3>
            <p className="mt-3 max-w-xs leading-relaxed text-primary-foreground/70">
              We ship across Germany, the EU, and worldwide — priced honestly from €3.95, free over your region&apos;s
              threshold. Cash on delivery at every step.
            </p>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 py-5 text-center text-xs text-primary-foreground/50">
          {"© "}
          {new Date().getFullYear()} MAGICA. Everyday magic for home &amp; life.
        </div>
      </footer>

      <BottomNav />
      <CartDrawer />
      <Toaster position="top-center" />
    </div>
  )
}
