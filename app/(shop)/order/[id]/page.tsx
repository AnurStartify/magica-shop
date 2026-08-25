import Link from "next/link"
import { notFound } from "next/navigation"
import { Check, Package, Truck, Home, CircleDot } from "lucide-react"

import { getOrderByNumber } from "@/lib/orders"
import { getShopContext } from "@/lib/i18n/server"
import { isRegionId, regionLabel } from "@/lib/shipping"
import { Button } from "@/components/ui/button"
import type { MessageKey } from "@/lib/i18n/dictionaries"
import { cn } from "@/lib/utils"

export async function generateMetadata() {
  const { t } = await getShopContext()
  return { title: t("order.metaTitle") }
}

const STEPS: { key: string; labelKey: MessageKey; icon: typeof Package }[] = [
  { key: "processing", labelKey: "order.step.processing", icon: Package },
  { key: "shipped", labelKey: "order.step.shipped", icon: Truck },
  { key: "delivered", labelKey: "order.step.delivered", icon: Home },
]

/**
 * The order confirmation — the one page a buyer is certain to read.
 *
 * It had been left out of the design system entirely: hard-coded English on a
 * site whose default language is Bosnian, its own heading sizes, its own card
 * treatment, and a headline written in the placeholder brand's voice. It now
 * uses the same type scale, the same section rhythm, the same hairline rules
 * and the same dictionary as every other route.
 *
 * The line items stay typographic: `order_items` records the product NAME and
 * price at the time of purchase and carries no image, and joining back to the
 * live product row to fetch one would make a historic receipt change whenever
 * the catalogue does. A receipt should say what was bought, not what the shop
 * sells today.
 */
export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getOrderByNumber(id)
  if (!data) notFound()
  const { order, items } = data
  const { t, money, regionName } = await getShopContext()

  const cancelled = order.status === "cancelled"
  const currentStep = STEPS.findIndex((s) => s.key === order.status)

  // Orders can carry a region id that is no longer offered (see the legacy map
  // in lib/shipping), so a translated name is used when there is one and the
  // canonical English label otherwise — a historic receipt still reads.
  const region = isRegionId(order.region) ? regionName(order.region) : regionLabel(order.region)

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-section md:px-8 md:py-section-lg">
      <div className="flex flex-col items-start">
        <span className="grid size-12 place-items-center rounded-full bg-accent/20 text-gold-ink">
          <Check className="size-6" />
        </span>
        <p className="mt-5 text-eyebrow uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          {t("order.number", { number: order.orderNumber })}
        </p>
        <h1 className="mt-2.5 text-balance font-serif text-h2 font-normal leading-[1.08] md:text-h1">
          {t("order.title")}
        </h1>
        <p className="mt-3 max-w-[52ch] text-pretty text-body leading-relaxed text-muted-foreground">
          {t("order.thanks", {
            name: order.customerName.split(" ")[0],
            email: order.customerEmail,
          })}
        </p>
      </div>

      {/* Status tracker */}
      <div className="mt-9">
        <div className="hairline" aria-hidden />
        <div className="py-6">
          {cancelled ? (
            <p className="flex items-center gap-2 text-meta font-medium text-destructive">
              <CircleDot className="size-4" /> {t("order.cancelled")}
            </p>
          ) : (
            <ol className="flex items-center justify-between">
              {STEPS.map((step, i) => {
                const done = i <= currentStep
                const Icon = step.icon
                return (
                  <li key={step.key} className="flex flex-1 flex-col items-center gap-2 text-center">
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-full border",
                        done
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-secondary text-muted-foreground",
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span
                      className={cn(
                        "text-caption",
                        done ? "font-medium text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {t(step.labelKey)}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
        <div className="hairline" aria-hidden />
      </div>

      {/* Summary */}
      <section className="mt-8">
        <h2 className="font-serif text-subhead font-normal">{t("order.summary")}</h2>

        <ul className="mt-4 flex flex-col gap-3">
          {items.map((i) => (
            <li key={i.id} className="flex items-baseline gap-3">
              <p className="min-w-0 flex-1 text-pretty text-meta text-muted-foreground">
                {i.productName} <span className="tabular-nums">×{i.quantity}</span>
              </p>
              <span className="shrink-0 text-meta tabular-nums">
                {money(i.unitPriceCents * i.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="my-4 h-px bg-border" aria-hidden />

        <dl className="flex flex-col gap-2 text-meta">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t("bag.subtotal")}</dt>
            <dd className="tabular-nums">{money(order.subtotalCents)}</dd>
          </div>
          {order.discountCents > 0 && (
            <div className="flex justify-between gap-3 text-[color:var(--fern)]">
              <dt>
                {t("bag.discount")} {order.promoCode ? `(${order.promoCode})` : ""}
              </dt>
              <dd className="tabular-nums">−{money(order.discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="min-w-0 truncate text-muted-foreground">
              {t("bag.delivery")} · {region}
            </dt>
            <dd className="shrink-0 tabular-nums">
              {order.shippingCents === 0 ? t("common.free") : money(order.shippingCents)}
            </dd>
          </div>
        </dl>

        <div className="my-4 h-px bg-border" aria-hidden />

        <div className="flex items-baseline justify-between gap-3">
          <span className="font-serif text-lead">{t("bag.total")}</span>
          <span className="font-serif text-h3 font-medium tabular-nums">
            {money(order.totalCents)}
          </span>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-lead font-normal">{t("order.shippingTo")}</h2>
        <address className="mt-2 not-italic text-meta leading-relaxed text-muted-foreground">
          {order.customerName}
          <br />
          {order.address}
          <br />
          {order.postalCode} {order.city}
          <br />
          {order.country}
        </address>
      </section>

      <Button asChild variant="outline" size="lg" className="mt-9 h-13 rounded-full px-6">
        <Link href="/products">{t("order.continue")}</Link>
      </Button>
    </div>
  )
}
