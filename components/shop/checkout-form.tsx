"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, Check, Tag, X, Wallet } from "lucide-react"
import { useCart } from "@/components/shop/cart-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatEur } from "@/lib/format"
import { SHIPPING_REGIONS, calcShippingCents, amountToFreeCents } from "@/lib/shipping"
import { useRegion } from "@/components/shop/region-provider"
import { validatePromoCode, placeOrder } from "@/app/actions/checkout"

type Applied = { code: string; percentOff: number }

export function CheckoutForm() {
  const router = useRouter()
  const { items, subtotalCents, clear } = useCart()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [regionId, setRegionId] = useState("domestic")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [postalCode, setPostalCode] = useState("")
  const [country, setCountry] = useState("Germany")

  const [promoInput, setPromoInput] = useState("")
  const [promo, setPromo] = useState<Applied | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [checkingPromo, setCheckingPromo] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const region = getRegion(regionId)!

  const discountCents = promo ? Math.round((subtotalCents * promo.percentOff) / 100) : 0
  const discountedSubtotal = subtotalCents - discountCents
  const shippingCents = useMemo(
    () => calcShippingCents(regionId, discountedSubtotal),
    [regionId, discountedSubtotal],
  )
  const totalCents = discountedSubtotal + shippingCents
  const freeShippingGap = region.freeThresholdCents - discountedSubtotal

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
      country,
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
      <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-card px-6 py-20 text-center">
        <p className="font-serif text-2xl font-medium">Nothing to check out</p>
        <p className="max-w-sm text-muted-foreground">Your bag is empty. Add a piece to begin.</p>
        <Button asChild size="lg">
          <Link href="/products">Explore the shop</Link>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
          <legend className="px-2 font-serif text-xl font-medium">Contact</legend>
          <div className="grid gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
          <legend className="px-2 font-serif text-xl font-medium">Delivery</legend>
          <div className="grid gap-2">
            <Label>Region</Label>
            <Select value={regionId} onValueChange={(v) => setRegionId(v as string)}>
              <SelectTrigger className="h-11" aria-label="Delivery region">
                <SelectValue>{(v: string) => getRegion(v)?.label}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SHIPPING_REGIONS.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{region.description}</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Street address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required autoComplete="street-address" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required autoComplete="address-level2" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="postal">Postal code</Label>
              <Input id="postal" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required autoComplete="postal-code" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} required autoComplete="country-name" />
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl font-medium">Order</h2>
        <Separator className="my-4" />
        <ul className="flex flex-col gap-3">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                {i.name} <span className="tabular-nums">×{i.quantity}</span>
              </span>
              <span className="tabular-nums">{formatEur(i.priceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>

        <Separator className="my-4" />

        {/* Promo code */}
        {promo ? (
          <div className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
            <span className="flex items-center gap-2 font-medium text-primary">
              <Check className="size-4" /> {promo.code} · {promo.percentOff}% off
            </span>
            <button type="button" onClick={removePromo} aria-label="Remove promo code" className="text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code"
                  className="h-10 pl-9 uppercase"
                  aria-label="Promo code"
                />
              </div>
              <Button type="button" variant="outline" onClick={applyPromo} disabled={checkingPromo || !promoInput.trim()}>
                {checkingPromo ? <Loader2 className="size-4 animate-spin" /> : "Apply"}
              </Button>
            </div>
            {promoError && <p className="text-xs text-destructive">{promoError}</p>}
          </div>
        )}

        <Separator className="my-4" />

        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatEur(subtotalCents)}</dd>
          </div>
          {discountCents > 0 && (
            <div className="flex justify-between text-primary">
              <dt>Discount</dt>
              <dd className="tabular-nums">−{formatEur(discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="tabular-nums">{shippingCents === 0 ? "Free" : formatEur(shippingCents)}</dd>
          </div>
        </dl>

        {shippingCents > 0 && freeShippingGap > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            Add {formatEur(freeShippingGap)} more for free {region.label} shipping.
          </p>
        )}

        <Separator className="my-4" />
        <div className="flex items-baseline justify-between">
          <span className="font-serif text-lg">Total</span>
          <span className="font-serif text-2xl tabular-nums">{formatEur(totalCents)}</span>
        </div>

        {formError && <p className="mt-4 text-sm text-destructive">{formError}</p>}

        <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Placing order…
            </>
          ) : (
            `Place order · ${formatEur(totalCents)}`
          )}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <Wallet className="size-3.5 text-accent-foreground" />
          Cash on delivery — pay in cash when it arrives.
        </p>
      </aside>
    </form>
  )
}
