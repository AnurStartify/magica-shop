import type { Metadata } from "next"
import { CartView } from "@/components/shop/cart-view"
import { getShopContext } from "@/lib/i18n/server"

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review the pieces in your bag before checkout.",
}

export default async function CartPage() {
  const { t } = await getShopContext()
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 md:py-14">
      <header className="mb-5 md:mb-8">
        <p className="eyebrow">{t("bag.eyebrow")}</p>
        <h1 className="mt-2 font-serif text-[2rem] font-medium md:mt-3 md:text-5xl">
          {t("bag.title")}
        </h1>
      </header>
      <CartView />
    </div>
  )
}
