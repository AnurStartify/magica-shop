import type { Metadata } from "next"
import { CheckoutForm } from "@/components/shop/checkout-form"
import { getShopContext } from "@/lib/i18n/server"

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order.",
}

export default async function CheckoutPage() {
  const { t } = await getShopContext()
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 md:py-14">
      <header className="mb-5 md:mb-8">
        <p className="eyebrow">{t("checkout.eyebrow")}</p>
        <h1 className="mt-2 font-serif text-[2rem] font-medium md:mt-3 md:text-5xl">
          {t("checkout.title")}
        </h1>
      </header>
      <CheckoutForm />
      {/* Clearance for the sticky submit bar above the bottom nav. */}
      <div className="h-16 md:hidden" aria-hidden />
    </div>
  )
}
