"use client"

import Link from "next/link"
import { Minus, Plus, X, ShoppingBag, ArrowRight } from "lucide-react"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { MAX_QUANTITY_PER_LINE, useCart } from "./cart-provider"
import { CartSummary, CashOnDeliveryNote } from "./cart-summary"
import { ProductFrame } from "./product-frame"
import { useMoney, useT } from "./preferences-provider"
import { useIsPhone } from "@/lib/use-media-query"

export function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, removeItem, subtotalCents, count } = useCart()
  const { money } = useMoney()
  const t = useT()
  const phone = useIsPhone()

  return (
    <Sheet open={isOpen} onOpenChange={(o) => (o ? null : closeCart())}>
      {/* A bottom sheet on a phone, the side drawer everywhere else.

          The right-hand drawer is a desktop pattern, and it was arriving at 75%
          of the screen — `w-full` never beat the primitive's own
          `data-[side=right]:w-3/4`, so a strip of the page showed down the
          left edge. It also stretched to full height for a one-item bag, which
          left a void larger than the item. A bottom sheet sizes to its content,
          starts under the thumb, and is the same shell the Filter and Sort
          sheets already use. */}
      <SheetContent
        side={phone ? "bottom" : "right"}
        showCloseButton={false}
        className="flex max-h-[88svh] flex-col gap-0 p-0 data-[side=bottom]:rounded-t-3xl data-[side=right]:h-full sm:max-w-md"
      >
        <SheetHeader className="relative flex-row items-center justify-between border-b border-border px-4 pb-3 pt-4 sm:pt-3">
          <div
            className="absolute inset-x-0 top-2 mx-auto h-1 w-10 rounded-full bg-border sm:hidden"
            aria-hidden
          />
          <SheetTitle className="font-serif text-[1.5rem] font-medium leading-tight">
            {t("bag.title")}
            {count > 0 && (
              <span className="ml-2 align-middle text-sm font-normal text-muted-foreground tabular-nums">
                {count} {t(count === 1 ? "common.item" : "common.items")}
              </span>
            )}
          </SheetTitle>
          <button
            onClick={closeCart}
            aria-label={t("bag.close")}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-secondary">
              <ShoppingBag className="size-7 text-muted-foreground" aria-hidden />
            </span>
            <div>
              <p className="font-serif text-xl">{t("bag.empty.title")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("bag.empty.short")}</p>
            </div>
            <Button asChild size="lg" className="h-12 rounded-full px-6" onClick={closeCart}>
              <Link href="/products">{t("bag.browse")}</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto px-4">
              {items.map((item) => (
                  <li key={item.productId} className="flex gap-3 py-3.5">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="tap w-[68px] shrink-0"
                    >
                      <ProductFrame
                        src={item.imageUrl}
                        alt={item.name}
                        sizes="68px"
                        shape="plain"
                        mat="none"
                        tint="bg-secondary/50"
                        edge="border-border"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="-my-1.5 inline-block py-2.5 text-pretty font-serif text-[0.95rem] leading-snug hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="-mr-1.5 -mt-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                          aria-label={t("bag.remove", { name: item.name })}
                        >
                          <X className="size-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                        {money(item.priceCents)} {t("common.each")}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            className="grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                            onClick={() => setQuantity(item.productId, item.quantity - 1)}
                            aria-label={t("bag.decrease", { name: item.name })}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            className="grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                            onClick={() => setQuantity(item.productId, item.quantity + 1)}
                            disabled={item.quantity >= MAX_QUANTITY_PER_LINE}
                            aria-label={t("bag.increase", { name: item.name })}
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <span className="shrink-0 font-serif text-base font-medium tabular-nums">
                          {money(item.priceCents * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
              ))}
            </ul>

            {/* Money + actions pinned to the bottom, clear of the home indicator. */}
            <div className="border-t border-border bg-card px-4 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <CartSummary subtotalCents={subtotalCents} itemCount={count} />

              <Button asChild size="lg" className="mt-4 h-13 w-full rounded-full" onClick={closeCart}>
                <Link href="/checkout">
                  {t("bag.checkout")}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="mt-1 h-11 w-full rounded-full"
                onClick={closeCart}
              >
                <Link href="/cart">{t("bag.viewFull")}</Link>
              </Button>

              <CashOnDeliveryNote className="mt-2.5" />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
