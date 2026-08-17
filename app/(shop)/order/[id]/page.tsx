import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Check, Package, Truck, Home, CircleDot } from "lucide-react"
import { getOrderByNumber } from "@/lib/orders"
import { getRegion } from "@/lib/shipping"
import { formatEur } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Order Confirmed",
}

const STEPS = [
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
]

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getOrderByNumber(id)
  if (!data) notFound()
  const { order, items } = data

  const cancelled = order.status === "cancelled"
  const currentStep = STEPS.findIndex((s) => s.key === order.status)
  const region = getRegion(order.region)

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 md:py-16">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent-foreground">
          <Check className="size-7" />
        </span>
        <p className="mt-6 text-xs uppercase tracking-[0.25em] text-muted-foreground tabular-nums">
          Order {order.orderNumber}
        </p>
        <h1 className="mt-2 text-balance font-serif text-4xl font-medium md:text-5xl">A little magic is on its way</h1>
        <p className="mt-3 max-w-md text-pretty text-muted-foreground">
          Thank you, {order.customerName.split(" ")[0]}. We&apos;ve sent a confirmation to {order.customerEmail}. Pay in
          cash when it arrives.
        </p>
      </div>

      {/* Status tracker */}
      <div className="mt-10 rounded-xl border border-border bg-card p-6">
        {cancelled ? (
          <p className="flex items-center gap-2 font-medium text-destructive">
            <CircleDot className="size-4" /> This order was cancelled.
          </p>
        ) : (
          <ol className="flex items-center justify-between">
            {STEPS.map((step, i) => {
              const done = i <= currentStep
              const Icon = step.icon
              return (
                <li key={step.key} className="flex flex-1 flex-col items-center gap-2 text-center">
                  <span
                    className={`flex size-10 items-center justify-center rounded-full border ${
                      done
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-secondary text-muted-foreground"
                    }`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className={`text-xs ${done ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                    {step.label}
                  </span>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {/* Summary */}
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="font-serif text-xl font-medium">Your order</h2>
        <Separator className="my-4" />
        <ul className="flex flex-col gap-3">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                {i.productName} <span className="tabular-nums">×{i.quantity}</span>
              </span>
              <span className="tabular-nums">{formatEur(i.unitPriceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <Separator className="my-4" />
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatEur(order.subtotalCents)}</dd>
          </div>
          {order.discountCents > 0 && (
            <div className="flex justify-between text-primary">
              <dt>Discount {order.promoCode ? `(${order.promoCode})` : ""}</dt>
              <dd className="tabular-nums">−{formatEur(order.discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping · {region?.label ?? order.region}</dt>
            <dd className="tabular-nums">{order.shippingCents === 0 ? "Free" : formatEur(order.shippingCents)}</dd>
          </div>
        </dl>
        <Separator className="my-4" />
        <div className="flex items-baseline justify-between">
          <span className="font-serif text-lg font-medium">Total</span>
          <span className="font-serif text-2xl font-medium tabular-nums">{formatEur(order.totalCents)}</span>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-6 text-sm">
        <h2 className="font-serif text-lg font-medium">Shipping to</h2>
        <address className="mt-2 not-italic text-muted-foreground">
          {order.customerName}
          <br />
          {order.address}
          <br />
          {order.postalCode} {order.city}
          <br />
          {order.country}
        </address>
      </div>

      <div className="mt-8 flex justify-center">
        <Button asChild variant="outline">
          <Link href="/products">Continue exploring</Link>
        </Button>
      </div>
    </div>
  )
}
