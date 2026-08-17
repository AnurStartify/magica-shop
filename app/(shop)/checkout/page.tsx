import type { Metadata } from "next"
import { CheckoutForm } from "@/components/shop/checkout-form"

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order.",
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-14">
      <header className="mb-8">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
          <span className="hairline-left" />
          Almost there
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium md:text-5xl">Checkout</h1>
      </header>
      <CheckoutForm />
    </div>
  )
}
