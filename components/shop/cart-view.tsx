"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react"
import { useCart } from "@/components/shop/cart-provider"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { formatEur } from "@/lib/format"

export function CartView() {
  const { items, subtotalCents, setQuantity, removeItem } = useCart()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 rounded-xl border border-border bg-card px-6 py-20 text-center">
        <p className="font-serif text-2xl font-medium">Your bag is empty</p>
        <p className="max-w-sm text-pretty text-muted-foreground">
          A little everyday magic is waiting. Wander into the shop and find yours.
        </p>
        <Button asChild size="lg">
          <Link href="/products">Explore the shop</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.productId}
            className="flex gap-4 rounded-lg border border-border bg-card p-4"
          >
            <Link
              href={`/products/${item.slug}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-secondary"
            >
              <Image src={item.imageUrl || "/placeholder.svg"} alt={item.name} fill className="object-cover" sizes="96px" />
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/products/${item.slug}`} className="font-serif text-lg leading-tight hover:text-primary">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">{formatEur(item.priceCents)} each</p>
                </div>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center rounded-md border border-border">
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <span className="font-serif text-lg">{formatEur(item.priceCents * item.quantity)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl font-medium">Summary</h2>
        <Separator className="my-4" />
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatEur(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="text-muted-foreground">Calculated at checkout</dd>
          </div>
        </dl>
        <Separator className="my-4" />
        <Button asChild size="lg" className="w-full">
          <Link href="/checkout">
            Proceed to Checkout
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
          <Link href="/products">Continue browsing</Link>
        </Button>
      </aside>
    </div>
  )
}
