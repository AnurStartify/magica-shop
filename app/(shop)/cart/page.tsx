import type { Metadata } from "next"
import { CartView } from "@/components/shop/cart-view"

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review the pieces in your bag before checkout.",
}

export default function CartPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-14">
      <header className="mb-8">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
          <span className="hairline-left" />
          Review
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium md:text-5xl">Your bag</h1>
      </header>
      <CartView />
    </div>
  )
}
