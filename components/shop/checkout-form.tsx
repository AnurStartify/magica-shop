"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, Check, Tag, X, Wallet, CreditCard, ShoppingBag } from "lucide-react"

import { useCart } from "@/components/shop/cart-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CartSummary, CashOnDeliveryNote, useCartTotals } from "@/components/shop/cart-summary"
import { RegionInline } from "@/components/shop/region-switcher"
import { ProductFrame } from "@/components/shop/product-frame"
import { useMoney, useT } from "@/components/shop/preferences-provider"
import { useRegion, useRegionCopy } from "@/components/shop/region-provider"
import { validatePromoCode, placeOrder } from "@/app/actions/checkout"
import { cn } from "@/lib/utils"

type Applied = { code: string; percentOff: number }

// A filled ground rather than a heavier border: on a white card a transparent
// field with a 1.3:1 hairline does not read as somewhere you can type.
const FIELD =
  "h-12 w-full rounded-xl border-transparent bg-secondary/45 text-base transition-colors focus-visible:border-ring focus-visible:bg-card"

export function CheckoutForm() {
  const router = useRouter()
  const { items, subtotalCents, count, clear } = useCart()
  const { regionId, region } = useRegion()
  const regionCopy = useRegionCopy()
  const { money, moneySum } = useMoney()
  const t = useT()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [postalCode, setPostalCode] = useState("")
  // Left blank rather than pre-filled: the delivery region is chosen above and
  // the country is the buyer's to state. `placeOrder` stores it verbatim.
  const [country, setCountry] = useState("")

  const [promoInput, setPromoInput] = useState("")
  const [promo, setPromo] = useState<Applied | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [checkingPromo, setCheckingPromo] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Promo comes off the goods; delivery is then charged on the discounted
  // subtotal. Same rule the server applies in app/actions/checkout.ts.
  const discountCents = promo ? Math.round((subtotalCents * promo.percentOff) / 100) : 0
  const { shippingCents, discountedSubtotal } = useCartTotals(subtotalCents, discountCents)
  const displayTotal = moneySum([discountedSubtotal, shippingCents])

  async function applyPromo() {
    setCheckingPromo(true)
    setPromoError(null)
    const res = await validatePromoCode(promoInput)
    setCheckingPromo(false)
    if (res.ok) {
      setPromo({ code: res.code, percentOff: res.percentOff })
      setPromoInput("")
    } else {
      setPromoError(res.error)
    }
  }

  function removePromo() {
    setPromo(null)
    setPromoError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    setSubmitting(true)
    const res = await placeOrder({
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      customerName: name,
      customerEmail: email,
      region: regionId,
      address,
      city,
      postalCode,
      country: country.trim() || region.label,
      promoCode: promo?.code,
    })
    if (res.ok) {
      clear()
      router.push(`/order/${res.orderNumber}`)
    } else {
      setFormError(res.error)
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card px-6 py-14 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-secondary">
          <ShoppingBag className="size-7 text-muted-foreground" aria-hidden />
        </span>
        <div>
          <p className="font-serif text-2xl font-medium">{t("checkout.empty.title")}</p>
          <p className="mt-2 max-w-sm text-muted-foreground">{t("checkout.empty.body")}</p>
        </div>
        <Button asChild size="lg" className="h-12 rounded-full px-6">
          <Link href="/products">{t("bag.explore")}</Link>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-10">
      <div className="flex flex-col gap-4 md:gap-6">
        {/* ------------------------------------------------------- 1 · Contact */}
        <Section step={1} title={t("checkout.contact")}>
          <div className="grid gap-1.5">
            <Label htmlFor="name">{t("checkout.name")}</Label>
            <Input
              id="name"
              className={FIELD}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder={t("checkout.ph.name")}
              autoComplete="name"
              enterKeyHint="next"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email">{t("checkout.email")}</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              className={FIELD}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder={t("checkout.ph.email")}
              autoComplete="email"
              enterKeyHint="next"
            />
            <p className="text-xs text-muted-foreground">{t("checkout.emailNote")}</p>
          </div>
        </Section>

        {/* ------------------------------------------------------ 2 · Delivery */}
        <Section step={2} title={t("checkout.delivery")}>
          <div className="grid gap-1.5">
            <Label>{t("checkout.regionLabel")}</Label>
            <RegionInline />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="address">{t("checkout.address")}</Label>
            <Input
              id="address"
              className={FIELD}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              placeholder={t("checkout.ph.address")}
              autoComplete="street-address"
              enterKeyHint="next"
            />
          </div>

          <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="city">{t("checkout.city")}</Label>
              <Input
                id="city"
                className={FIELD}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                placeholder={t("checkout.ph.city")}
                autoComplete="address-level2"
                enterKeyHint="next"
              />
            </div>
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="postal">{t("checkout.postal")}</Label>
              <Input
                id="postal"
                className={FIELD}
                inputMode="numeric"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
                placeholder={t("checkout.ph.postal")}
                autoComplete="postal-code"
                enterKeyHint="next"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="country">{t("checkout.country")}</Label>
            <Input
              id="country"
              className={FIELD}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder={regionCopy.name(region.id)}
              autoComplete="country-name"
              enterKeyHint="done"
            />
          </div>
        </Section>

        {/* ------------------------------------------------------- 3 · Payment */}
        <Section step={3} title={t("checkout.payment")}>
          <div className="flex items-start gap-3 rounded-xl border-2 border-accent bg-accent/10 p-3.5">
            <Wallet className="mt-0.5 size-5 shrink-0 text-accent-foreground" aria-hidden />
            <div className="min-w-0 text-sm">
              <p className="font-medium">{t("product.cod")}</p>
              <p className="leading-snug text-muted-foreground">
                {t("checkout.codNote", { amount: displayTotal })}
              </p>
            </div>
            <Check className="ml-auto mt-0.5 size-5 shrink-0 text-accent-foreground" aria-hidden />
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border p-3.5 opacity-55">
            <CreditCard className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="text-sm">
              <p className="font-medium">{t("checkout.card")}</p>
              <p className="text-muted-foreground">{t("checkout.cardNote")}</p>
            </div>
          </div>
        </Section>

        {/* --------------------------------------------------------- 4 · Promo */}
        <Section step={4} title={t("checkout.promo")}>
          {promo ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[color:var(--fern)]/40 bg-[color-mix(in_oklab,var(--fern)_10%,var(--card))] p-2 pl-3.5">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[color:var(--fern)]">
                <Check className="size-4 shrink-0" aria-hidden />
                <span className="truncate">
                  {t("checkout.promoApplied", { code: promo.code, percent: promo.percentOff })}
                </span>
              </span>
              <button
                type="button"
                onClick={removePromo}
                aria-label={t("checkout.promoRemove", { code: promo.code })}
                className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Tag className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t("checkout.promoPlaceholder")}
                    className={`${FIELD} w-full pl-10 uppercase`}
                    aria-label={t("checkout.promo")}
                    autoCapitalize="characters"
                    autoComplete="off"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 shrink-0 rounded-xl px-5"
                  onClick={applyPromo}
                  disabled={checkingPromo || !promoInput.trim()}
                >
                  {checkingPromo ? <Loader2 className="size-4 animate-spin" /> : t("checkout.promoApply")}
                </Button>
              </div>
              {promoError && <p className="text-xs text-destructive">{promoError}</p>}
              <p className="text-xs leading-snug text-muted-foreground">{t("checkout.promoNote")}</p>
            </div>
          )}
        </Section>
      </div>

      {/* ---------------------------------------------------------- Order panel */}
      <aside className="mt-4 lg:mt-0 lg:h-fit lg:sticky lg:top-28">
        <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
          <h2 className="font-serif text-xl font-medium md:text-2xl">{t("checkout.order")}</h2>

          <ul className="mt-3 flex flex-col gap-2.5">
            {items.map((i) => (
              <li key={i.productId} className="flex items-center gap-3">
                <div className="w-12 shrink-0">
                  <ProductFrame
                    src={i.imageUrl}
                    alt={i.name}
                    sizes="48px"
                    shape="plain"
                    mat="none"
                    tint="bg-secondary/50"
                    edge="border-border"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-pretty font-serif text-sm leading-tight">{i.name}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {i.quantity} × {money(i.priceCents)}
                  </p>
                </div>
                <span className="shrink-0 text-sm tabular-nums">
                  {money(i.priceCents * i.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <CartSummary
              subtotalCents={subtotalCents}
              itemCount={count}
              discountCents={discountCents}
              promoLabel={
                promo
                  ? t("checkout.promoApplied", { code: promo.code, percent: promo.percentOff })
                  : undefined
              }
              showRegion={false}
            />
          </div>

          {formError && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formError}
            </p>
          )}

          {/* Desktop and tablet submit. On a phone the sticky bar below owns it,
              so the total and the action are never four sections away. */}
          <Button
            type="submit"
            size="lg"
            className="mt-5 hidden h-13 w-full rounded-full md:inline-flex"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" /> {t("checkout.placing")}
              </>
            ) : (
              <>
                {t("checkout.place")}
                <span className="font-serif tabular-nums">{displayTotal}</span>
              </>
            )}
          </Button>

          <CashOnDeliveryNote className="mt-3" />
        </div>
      </aside>

      {/* ------------------------------------------- Sticky mobile submit bar */}
      <div
        className={cn(
          "fixed inset-x-0 z-30 border-t border-border bg-background/95 backdrop-blur-md md:hidden",
          "bottom-[calc(var(--bottomnav-h)+env(safe-area-inset-bottom))]",
        )}
      >
        <div className="flex items-center gap-3 px-4 py-2.5">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {t("bag.total")}
            </p>
            <p className="font-serif text-lg font-medium leading-tight tabular-nums">
              {displayTotal}
            </p>
          </div>
          <Button
            type="submit"
            className="ml-auto h-12 shrink-0 rounded-full px-6"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" /> {t("checkout.placing")}
              </>
            ) : (
              t("checkout.place")
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}

/** Numbered form block — the concept's "three short blocks" structure. */
function Section({
  step,
  title,
  children,
}: {
  step: number
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 md:p-5">
      <h2 className="flex items-center gap-2.5 font-serif text-lg font-medium md:text-xl">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent/20 text-xs font-semibold tabular-nums text-accent-foreground">
          {step}
        </span>
        {title}
      </h2>
      <div className="mt-3.5 flex flex-col gap-3.5">{children}</div>
    </section>
  )
}
