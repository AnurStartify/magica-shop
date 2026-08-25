"use client"

import Link from "next/link"
import { Minus, Plus, X, ArrowRight, ShoppingBag } from "lucide-react"

import { MAX_QUANTITY_PER_LINE, useCart } from "@/components/shop/cart-provider"
import { Button } from "@/components/ui/button"
import { CartSummary, CashOnDeliveryNote } from "./cart-summary"
import { ProductFrame } from "./product-frame"
import { useMoney, useT } from "./preferences-provider"

export function CartView() {
  const { items, subtotalCents, count, setQuantity, removeItem } = useCart()
  const { money } = useMoney()
  const t = useT()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card px-6 py-14 text-center md:py-20">
        <span className="grid size-16 place-items-center rounded-full bg-secondary">
          <ShoppingBag className="size-7 text-muted-foreground" aria-hidden />
        </span>
        <div>
          <p className="font-serif text-2xl font-medium">{t("bag.empty.title")}</p>
          <p className="mx-auto mt-2 max-w-sm text-pretty text-muted-foreground">
            {t("bag.empty.long")}
          </p>
        </div>
        <Button asChild size="lg" className="h-12 rounded-full px-6">
          <Link href="/products">{t("bag.explore")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-10">
      <ul className="flex flex-col divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.productId} className="flex gap-3.5 py-4 md:gap-5 md:py-5">
            <Link href={`/products/${item.slug}`} className="tap w-[88px] shrink-0 md:w-28">
              <ProductFrame
                src={item.imageUrl}
                alt={item.name}
                sizes="(max-width: 767px) 88px, 112px"
                mat="none"
                tint="bg-secondary/50"
                edge="border-border"
              />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="-my-1 inline-block py-2.5 text-pretty font-serif text-base leading-snug hover:text-primary md:text-lg"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs tabular-nums text-muted-foreground md:text-sm">
                    {money(item.priceCents)} {t("common.each")}
                  </p>
                </div>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="-mr-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                  aria-label={t("bag.remove", { name: item.name })}
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                <div className="flex items-center rounded-full border border-border">
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={t("bag.decrease", { name: item.name })}
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm tabular-nums">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= MAX_QUANTITY_PER_LINE}
                    className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                    aria-label={t("bag.increase", { name: item.name })}
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <span className="shrink-0 font-serif text-lg font-medium tabular-nums">
                  {money(item.priceCents * item.quantity)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="mt-6 lg:mt-0 lg:h-fit lg:sticky lg:top-28">
        <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
          <h2 className="font-serif text-xl font-medium md:text-2xl">{t("bag.summary")}</h2>
          <div className="mt-3">
            <CartSummary subtotalCents={subtotalCents} itemCount={count} />
          </div>

          <Button asChild size="lg" className="mt-5 h-13 w-full rounded-full">
            <Link href="/checkout">
              {t("bag.checkout")}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="mt-1 h-11 w-full rounded-full">
            <Link href="/products">{t("bag.keepBrowsing")}</Link>
          </Button>

          <CashOnDeliveryNote className="mt-2.5" />
        </div>
      </aside>
    </div>
  )
}
