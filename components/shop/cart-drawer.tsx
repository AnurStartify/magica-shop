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

/**
 * THE BAG.
 *
 * WHAT WAS WRONG, because the layout failure is not obvious from the markup.
 *
 * The drawer is a flex column: header, item list, money panel. The list carried
 * `flex-1`, which is `flex: 1 1 0%` — a flex BASIS of zero. So the list
 * contributed nothing to the column's content height while the money panel
 * contributed all of its own, and when the two together exceeded the drawer,
 * the negative free space was distributed by `shrink × basis`. The list's basis
 * is 0, so its shrink weight is 0: it could not take any of the deficit, and it
 * could not grow either, because there was no free space left to grow into.
 *
 * The result on a short viewport was a list about 40px tall. Inside it: one
 * thumbnail clipped to a sliver, the quantity stepper and the line price
 * scrolled out of sight, and — because a 40px box with 110px of content
 * overflows — a native scrollbar. On Windows that scrollbar is drawn with
 * STEPPER ARROWS at each end, which is the pair of arrows in the middle of the
 * bag, and the single strongest reason it read as a broken browser widget
 * rather than as a shop's bag.
 *
 * Three things fix it, and all three are needed:
 *
 *   1. The money panel got shorter. The region control was a ~110px card, so
 *      it became `RegionCompact`, one row of 40px. "View full bag" was a second
 *      full-height button under the CTA, so it became a text link. The
 *      cash-on-delivery reassurance was a filled gold panel, so it became a
 *      stated line. Roughly 150px came back, and it went to the items.
 *   2. Header and money panel are `shrink-0`, so the deficit can no longer be
 *      taken out of them either — the drawer now sizes honestly instead of
 *      quietly crushing one child.
 *   3. The list scrolls under `.scroll-slim`, which removes the operating
 *      system's scrollbar arrows. See app/globals.css.
 *
 * Every behaviour is unchanged: same cart context, same quantity clamp, same
 * links, same region dialog, same checkout route.
 */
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
          sheets already use.

          The width is set with a `data-[side=right]:` prefix to match the
          primitive's own `data-[side=right]:sm:max-w-sm`. A bare `sm:max-w-md`
          is a DIFFERENT key to tailwind-merge, so both survived the merge and
          which one won came down to stylesheet order — 384px or 448px
          depending on the build. Same specificity, one winner, 27rem.

          `overflow-hidden` matters: it is what stops a squeezed panel spilling
          past the rounded corners instead of scrolling inside them. */}
      <SheetContent
        side={phone ? "bottom" : "right"}
        showCloseButton={false}
        className="flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0 data-[side=bottom]:rounded-t-3xl data-[side=right]:h-full data-[side=right]:sm:max-w-[27rem]"
      >
        <SheetHeader className="relative shrink-0 flex-row items-center justify-between border-b border-border px-5 pb-3 pt-4 sm:pt-3.5">
          <div
            className="absolute inset-x-0 top-2 mx-auto h-1 w-10 rounded-full bg-border sm:hidden"
            aria-hidden
          />
          <SheetTitle className="font-serif text-[1.375rem] font-medium leading-tight">
            {t("bag.title")}
            {count > 0 && (
              <span className="ml-2 align-middle text-caption font-normal tabular-nums text-muted-foreground">
                {count} {t(count === 1 ? "common.item" : "common.items")}
              </span>
            )}
          </SheetTitle>
          <button
            onClick={closeCart}
            aria-label={t("bag.close")}
            className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-secondary">
              <ShoppingBag className="size-7 text-muted-foreground" strokeWidth={1.5} aria-hidden />
            </span>
            <div>
              <p className="font-serif text-xl">{t("bag.empty.title")}</p>
              <p className="mt-1 text-meta text-muted-foreground">{t("bag.empty.short")}</p>
            </div>
            <Button asChild size="lg" className="h-12 rounded-full px-7" onClick={closeCart}>
              <Link href="/products">{t("bag.browse")}</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="scroll-slim min-h-0 flex-1 divide-y divide-border overflow-y-auto overscroll-contain px-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3.5 py-4">
                  {/* A FIXED, SQUARE thumbnail. It had no `ratio`, so its
                      height came from whatever room the row had left — which
                      is how it ended up a 68x25 sliver once the list
                      collapsed. An explicit square cannot be squashed by its
                      parent. */}
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="tap size-[72px] shrink-0"
                  >
                    <ProductFrame
                      src={item.imageUrl}
                      alt={item.name}
                      sizes="72px"
                      shape="plain"
                      mat="none"
                      ratio="aspect-square"
                      tint="bg-secondary/40"
                      edge="border-border"
                    />
                  </Link>

                  {/* Matches the thumbnail, so the row has one height whatever
                      the name wraps to and the two columns start on the same
                      line. */}
                  <div className="flex min-h-[72px] min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-pretty font-serif text-[0.9375rem] leading-snug transition-colors hover:text-gold-ink"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="-mr-2 -mt-1.5 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        aria-label={t("bag.remove", { name: item.name })}
                      >
                        <X className="size-3.5" strokeWidth={1.5} />
                      </button>
                    </div>

                    <p className="mt-1 text-caption tabular-nums text-muted-foreground">
                      {money(item.priceCents)} {t("common.each")}
                    </p>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-2.5">
                      {/* 32px controls inside a 34px pill, down from 40px.
                          The stepper was the heaviest object in the row and
                          it was competing with the line total for the eye. */}
                      <div className="flex h-[34px] items-center rounded-full border border-border">
                        <button
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                          onClick={() => setQuantity(item.productId, item.quantity - 1)}
                          aria-label={t("bag.decrease", { name: item.name })}
                        >
                          <Minus className="size-3.5" strokeWidth={1.75} />
                        </button>
                        <span className="w-5 text-center text-caption tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                          onClick={() => setQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= MAX_QUANTITY_PER_LINE}
                          aria-label={t("bag.increase", { name: item.name })}
                        >
                          <Plus className="size-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                      <span className="shrink-0 font-serif text-[1.0625rem] font-medium leading-none tabular-nums">
                        {money(item.priceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Money + actions, pinned and `shrink-0` so the deficit can never
                be taken out of the item list again. Clear of the home
                indicator. */}
            <div className="shrink-0 border-t border-border bg-card px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
              <CartSummary subtotalCents={subtotalCents} itemCount={count} compact />

              <Button asChild size="lg" className="mt-3.5 h-12 w-full rounded-full" onClick={closeCart}>
                <Link href="/checkout">
                  {t("bag.checkout")}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              {/* A link, not a second button. Two stacked full-width pills read
                  as two equal choices; the bag has one primary action and one
                  way back to the full page. */}
              <div className="mt-2.5 text-center">
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="inline-block py-1 text-eyebrow font-medium uppercase tracking-[0.14em] text-muted-foreground underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:text-foreground"
                >
                  {t("bag.viewFull")}
                </Link>
              </div>

              <div className="hairline mt-3" aria-hidden />
              <CashOnDeliveryNote className="mt-3" />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
