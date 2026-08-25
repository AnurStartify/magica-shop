"use client"

import { useEffect, useRef, useState } from "react"
import { Minus, Plus, ShoppingBag, Wallet } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { MAX_QUANTITY_PER_LINE, useCart } from "./cart-provider"
import { useRegion, useRegionCopy } from "./region-provider"
import { RegionInline } from "./region-switcher"
import { useMoney, useT } from "./preferences-provider"
import { calcShippingCents, amountToFreeCents, freeDeliveryProgress } from "@/lib/shipping"
import { flyToCart } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { PublicProduct } from "@/lib/products"

/**
 * Everything on the product page that depends on quantity or on the selected
 * region: stock state, the quantity stepper, Add to bag, the delivery card and
 * the sticky mobile action bar.
 *
 * Cart, region, language and currency all come from the existing providers, and
 * delivery figures come from lib/shipping — no pricing rules are re-implemented
 * here.
 */
export function ProductBuyPanel({ product }: { product: PublicProduct }) {
  const { addItem } = useCart()
  const { regionId, region } = useRegion()
  const copy = useRegionCopy()
  const { money } = useMoney()
  const t = useT()
  const [qty, setQty] = useState(1)
  const [showBar, setShowBar] = useState(false)
  const inlineRef = useRef<HTMLDivElement>(null)

  const soldOut = !product.inStock
  const lineTotal = product.priceCents * qty
  const shipping = calcShippingCents(regionId, lineTotal)
  const toFree = amountToFreeCents(regionId, lineTotal)
  const progress = freeDeliveryProgress(regionId, lineTotal)
  const regionName = copy.name(region.id)

  // The sticky bar appears only once the inline Add has scrolled off the TOP.
  //
  // Testing `!entry.isIntersecting` alone was not enough: an element still
  // below the fold is equally "not intersecting", so on a fresh page load the
  // bar was already on screen — sitting over the product description, directly
  // above an Add button the visitor had not scrolled to yet. Checking that the
  // element is above the viewport distinguishes the two cases.
  useEffect(() => {
    const el = inlineRef.current
    if (!el || soldOut) return
    const io = new IntersectionObserver(
      ([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-8px 0px 0px 0px", threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [soldOut])

  function handleAdd(event: React.MouseEvent<HTMLElement>) {
    // Send the piece to the bag before the state change, so the flight is
    // measured against the page as the visitor still sees it. It starts at the
    // gallery frame when that is on screen and at the pressed button otherwise
    // — the sticky bar is reachable long after the gallery has scrolled away.
    const frame = document.querySelector<HTMLElement>("[data-fly-source]")
    const frameRect = frame?.getBoundingClientRect()
    const frameVisible = frameRect && frameRect.bottom > 0 && frameRect.top < window.innerHeight
    flyToCart(
      product.imageUrl,
      frameVisible ? frameRect : event.currentTarget.getBoundingClientRect(),
    )

    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
      },
      qty,
    )
    toast.success(t("product.added", { name: product.name }))
  }

  return (
    <>
      {/* ------------------------------------------------------- Availability

          Two states, never three. The client's rule is that a customer sees
          "In stock" or "Out of stock" and never a quantity — and the old
          "Only 3 left — a limited run" was both a leak and a scarcity claim
          nobody had authorised. `PublicProduct` no longer carries the number,
          so this cannot regress. */}
      <p className="mt-4 text-meta">
        {soldOut ? (
          <span className="text-muted-foreground">{t("product.soldOut")}</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-[color:var(--fern)]">
            <span className="size-1.5 rounded-full bg-[color:var(--fern)]" />
            {t("product.inStock")}
          </span>
        )}
      </p>

      {/* -------------------------------------------------- Quantity + add */}
      <div ref={inlineRef} className="mt-4 scroll-mt-32">
        {soldOut ? (
          <Button size="lg" className="h-14 w-full rounded-full" disabled>
            {t("product.soldOutBadge")}
          </Button>
        ) : (
          /* Two rows until lg, one row from lg.

             Side by side, the stepper, the label and the running total needed
             ~240px of a 209px button at 375 — "Dodaj u korpu" lost 33px off its
             right-hand side. That was fixed at `sm`, but the fix used the wrong
             axis: from md this column is HALF the page, so at 768px it is 336px
             wide and the row broke again on every tablet — the one width a
             client is most likely to demo on. The column only clears ~460px at
             lg, which is where the row genuinely fits. */
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-stretch">
            <div className="flex items-center gap-3 lg:gap-0">
              <span className="text-eyebrow font-medium uppercase tracking-[0.14em] text-muted-foreground lg:hidden">
                {t("product.quantity")}
              </span>
              <div className="flex shrink-0 items-center rounded-full border border-border bg-card">
                <QtyButton
                  label={t("product.decrease")}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                >
                  <Minus className="size-4" />
                </QtyButton>
                <span className="w-7 text-center font-serif text-lg tabular-nums">{qty}</span>
                <QtyButton
                  label={t("product.increase")}
                  onClick={() => setQty((q) => Math.min(MAX_QUANTITY_PER_LINE, q + 1))}
                  disabled={qty >= MAX_QUANTITY_PER_LINE}
                >
                  <Plus className="size-4" />
                </QtyButton>
              </div>
            </div>

            <Button
              size="lg"
              /* `lg:flex-1`, not `flex-1`: below lg this button is a child of a
                 flex COLUMN, where flex-basis:0 wins over h-14 on the main axis
                 and collapsed it to a 25px sliver. */
              className="h-14 w-full min-w-0 gap-2.5 rounded-full px-5 text-body lg:flex-1"
              onClick={handleAdd}
            >
              <ShoppingBag className="size-4" />
              <span className="truncate">{t("product.addToBag")}</span>
              <span className="ml-auto shrink-0 font-serif tabular-nums">{money(lineTotal)}</span>
            </Button>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------- Delivery */}
      <div className="mt-5 rounded-2xl border border-border bg-card p-3">
        <p className="eyebrow">{t("product.delivery")}
        </p>

        <div className="mt-2.5">
          <RegionInline className="border-border bg-secondary/40" />
        </div>

        <dl className="mt-3 grid gap-2 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="min-w-0 truncate text-muted-foreground">
              {t("product.deliveryTo", { region: regionName })}
            </dt>
            <dd className="shrink-0 font-medium tabular-nums">
              {shipping === 0 ? (
                <span className="text-[color:var(--fern)]">{t("common.free")}</span>
              ) : (
                money(shipping)
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{t("product.freeOver")}</dt>
            <dd className="shrink-0 tabular-nums">{money(region.freeThresholdCents)}</dd>
          </div>
        </dl>

        {/* Progress toward free delivery — the one upsell, and an honest one. */}
        {toFree > 0 ? (
          <div className="mt-3">
            <div
              className="h-1.5 overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              aria-label={t("product.freeProgress")}
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${Math.max(3, Math.round(progress * 100))}%` }}
              />
            </div>
            <p className="mt-2 text-xs leading-snug text-muted-foreground">
              {t("product.addMore", { amount: money(toFree), region: regionName })}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-xs font-medium leading-snug text-[color:var(--fern)]">
            {t("product.qualifies", { region: regionName })}
          </p>
        )}

        <div className="mt-3.5 h-px bg-border" />

        <div className="mt-3 flex items-start gap-2.5">
          <Wallet className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
          <div className="text-sm">
            <p className="font-medium">{t("product.cod")}</p>
            <p className="leading-snug text-muted-foreground">{t("product.codBody")}</p>
          </div>
        </div>
      </div>

      {/* ------------------------------------------- Sticky mobile action bar */}
      {!soldOut && (
        <div
          className={cn(
            // There is no fixed bottom nav any more, so the bar sits on the
            // bottom edge itself and carries its own safe-area padding.
            "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-[opacity,transform] duration-300 md:hidden",
            showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
          )}
          aria-hidden={!showBar}
        >
          <div className="flex items-center gap-3 px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-serif text-sm leading-tight">{product.name}</p>
              <p className="text-xs tabular-nums text-muted-foreground">
                {qty} × {money(product.priceCents)}
              </p>
            </div>
            {/* The sticky bar is the primary conversion control for most of the
                page's scroll length on a phone, so it says what it does rather
                than showing a bare sum — a price on a button reads as "pay
                this now". The aria-label keeps the full verb for screen
                readers even when the visible label is the short one. */}
            <Button
              className="ml-auto h-12 shrink-0 gap-2 rounded-full px-4"
              onClick={handleAdd}
              tabIndex={showBar ? 0 : -1}
              aria-label={t("product.addToBag")}
            >
              <ShoppingBag className="size-4" />
              <span>{t("product.add")}</span>
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

/** 48px stepper control — comfortable for a thumb. */
function QtyButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="tap grid size-12 place-items-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-35"
    >
      {children}
    </button>
  )
}
