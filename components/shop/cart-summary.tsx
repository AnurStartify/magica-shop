"use client"

import { Wallet } from "lucide-react"

import { useRegion, useRegionCopy } from "./region-provider"
import { RegionCompact, RegionInline } from "./region-switcher"
import { useMoney, useT } from "./preferences-provider"
import { calcShippingCents, amountToFreeCents, freeDeliveryProgress } from "@/lib/shipping"
import { cn } from "@/lib/utils"

/**
 * The money panel, shared by the bag drawer, the cart page and checkout so the
 * three can never quote different numbers.
 *
 * Mirrors the server rule in app/actions/checkout.ts: a promo comes off the
 * goods, and delivery is then charged on the discounted subtotal. All figures
 * come from lib/shipping — nothing is re-implemented here — and every amount
 * stays EUR cents until the moment it is printed.
 */
export function useCartTotals(subtotalCents: number, discountCents = 0) {
  const { regionId, region } = useRegion()
  const discountedSubtotal = subtotalCents - discountCents
  const shippingCents = calcShippingCents(regionId, discountedSubtotal)
  return {
    region,
    regionId,
    discountedSubtotal,
    shippingCents,
    totalCents: discountedSubtotal + shippingCents,
    toFreeCents: amountToFreeCents(regionId, discountedSubtotal),
    progress: freeDeliveryProgress(regionId, discountedSubtotal),
  }
}

export function CartSummary({
  subtotalCents,
  itemCount,
  discountCents = 0,
  promoLabel,
  showRegion = true,
  compact = false,
  className,
}: {
  subtotalCents: number
  itemCount: number
  discountCents?: number
  promoLabel?: string
  showRegion?: boolean
  /**
   * Drawer sizing. The bag drawer has to fit the money AND the items, so it
   * takes the one-row region control and tighter gaps; the cart page and
   * checkout keep the full card, which is where the delivery cost and transit
   * time have room to be stated.
   */
  compact?: boolean
  className?: string
}) {
  const { region, shippingCents, toFreeCents, progress } = useCartTotals(
    subtotalCents,
    discountCents,
  )
  const { money, moneySum } = useMoney()
  const copy = useRegionCopy()
  const t = useT()
  const regionName = copy.name(region.id)

  return (
    <div className={cn("flex flex-col", compact ? "gap-2.5" : "gap-3", className)}>
      {showRegion && (compact ? <RegionCompact /> : <RegionInline />)}

      {/* Progress toward free delivery — the one upsell, and an honest one. */}
      {toFreeCents > 0 ? (
        <div>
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
          <p className="mt-1.5 text-xs leading-snug text-muted-foreground">
            {t("bag.addMore", { amount: money(toFreeCents), region: regionName })}
          </p>
        </div>
      ) : (
        <p className="text-xs font-medium leading-snug text-[color:var(--fern)]">
          {t("bag.freeAlready", { region: regionName })}
        </p>
      )}

      <div className="hairline" aria-hidden />

      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted-foreground">
            {t("bag.subtotal")}{" "}
            <span className="tabular-nums">
              ({itemCount} {t(itemCount === 1 ? "common.item" : "common.items")})
            </span>
          </dt>
          <dd className="shrink-0 tabular-nums">{money(subtotalCents)}</dd>
        </div>

        {discountCents > 0 && (
          <div className="flex items-baseline justify-between gap-3 text-[color:var(--fern)]">
            <dt className="min-w-0 truncate">{promoLabel ?? t("bag.discount")}</dt>
            <dd className="shrink-0 tabular-nums">−{money(discountCents)}</dd>
          </div>
        )}

        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-muted-foreground">{t("bag.delivery")}</dt>
          <dd className="shrink-0 tabular-nums">
            {shippingCents === 0 ? (
              <span className="text-[color:var(--fern)]">{t("common.free")}</span>
            ) : (
              money(shippingCents)
            )}
          </dd>
        </div>
      </dl>

      <div className="hairline" aria-hidden />

      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-lg">{t("bag.total")}</span>
        {/* Summed from the converted lines rather than from a converted total,
            so the printed breakdown always adds up to the printed total in
            whichever currency is on screen. */}
        <span className="font-serif text-[1.6rem] font-medium leading-none tabular-nums">
          {moneySum([subtotalCents, -discountCents, shippingCents])}
        </span>
      </div>
    </div>
  )
}

/** Cash-on-delivery reassurance, stated wherever money is shown. */
export function CashOnDeliveryNote({ className }: { className?: string }) {
  const t = useT()
  return (
    <p
      className={cn(
        // Was a filled gold panel. On a page whose own rule is that chrome is
        // neutral and gold appears about twice per view, a tinted block at the
        // foot of the bag spent the accent on a reassurance — and read as a
        // notification banner rather than as part of the bag. Stated as a line
        // under a hairline it says exactly the same thing and stops competing
        // with the one control beneath it.
        "flex items-start gap-2 text-caption leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <Wallet className="mt-px size-3.5 shrink-0 text-gold-ink" aria-hidden />
      <span>
        <span className="font-medium text-foreground">{t("bag.codTitle")}</span>{" "}
        {t("bag.codBody")}
      </span>
    </p>
  )
}
