"use client"

import Link from "next/link"
import Image from "next/image"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCart } from "./cart-provider"
import { formatPrice } from "@/lib/format"

export function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, removeItem, subtotalCents, count } = useCart()

  return (
    <Sheet open={isOpen} onOpenChange={(o) => (o ? null : closeCart())}>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-serif text-2xl font-medium">Your bag</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" aria-hidden="true" />
            <p className="text-muted-foreground">Your bag is empty.</p>
            <Button asChild variant="secondary" onClick={closeCart}>
              <Link href="/products">Browse the shop</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-4 py-2">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3 py-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                    <Image
                      src={item.imageUrl || "/placeholder.svg"}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium leading-tight text-pretty">{item.name}</span>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <span className="text-sm text-muted-foreground">{formatPrice(item.priceCents)}</span>
                    <div className="mt-auto flex items-center gap-2">
                      <div className="flex items-center rounded-md border border-border">
                        <button
                          className="grid size-8 place-items-center text-muted-foreground hover:text-foreground"
                          onClick={() => setQuantity(item.productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums">{item.quantity}</span>
                        <button
                          className="grid size-8 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                          onClick={() => setQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="ml-auto font-medium tabular-nums">
                        {formatPrice(item.priceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <SheetFooter className="border-t border-border">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal ({count})</span>
                <span className="font-serif text-xl">{formatPrice(subtotalCents)}</span>
              </div>
              <Separator className="mb-3" />
              <Button asChild size="lg" className="w-full" onClick={closeCart}>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
              <Button asChild variant="ghost" className="w-full" onClick={closeCart}>
                <Link href="/cart">View full bag</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
