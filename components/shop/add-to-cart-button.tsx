"use client"

import { useState } from "react"
import { Minus, Plus, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useCart } from "./cart-provider"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/lib/db/schema"

export function AddToCartButton({ product, withQuantity = false }: { product: Product; withQuantity?: boolean }) {
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const soldOut = product.stock <= 0

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      qty,
    )
    toast.success(`${product.name} added to your bag`)
  }

  if (soldOut) {
    return (
      <Button size="lg" className="w-full" disabled>
        Sold Out
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {withQuantity && (
        <div className="flex items-center justify-center rounded-md border border-border">
          <button
            className="grid size-11 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center tabular-nums">{qty}</span>
          <button
            className="grid size-11 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            disabled={qty >= product.stock}
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>
      )}
      <Button size="lg" className="flex-1" onClick={handleAdd}>
        <ShoppingBag className="size-4" />
        Add to bag
        {withQuantity && (
          <span className="ml-auto tabular-nums opacity-90">{formatPrice(product.priceCents * qty)}</span>
        )}
      </Button>
    </div>
  )
}
