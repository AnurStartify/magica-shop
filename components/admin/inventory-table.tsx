"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { toast } from "sonner"
import { Loader2, Check } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { updateProductStock, updateProductPrice } from "@/app/actions/admin"
import type { Product } from "@/lib/db/schema"

function Row({ product }: { product: Product }) {
  const [stock, setStock] = useState(String(product.stock))
  const [price, setPrice] = useState((product.priceCents / 100).toFixed(2))
  const [pending, startTransition] = useTransition()

  const dirty = Number(stock) !== product.stock || Number(price) !== product.priceCents / 100

  function save() {
    startTransition(async () => {
      const [s, p] = await Promise.all([
        updateProductStock(product.id, Number(stock)),
        updateProductPrice(product.id, Number(price)),
      ])
      if (s.ok && p.ok) {
        toast.success(`${product.name} updated`)
      } else {
        toast.error(s.error ?? p.error ?? "Could not save changes")
      }
    })
  }

  const low = Number(stock) <= 20

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-secondary">
          <Image src={product.imageUrl || "/placeholder.svg"} alt={product.name} fill className="object-cover" sizes="48px" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name}</p>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.collection}</p>
        </div>
      </div>

      <div className="flex items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Price (€)
          <Input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
            className="h-9 w-24"
            aria-label={`Price for ${product.name}`}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Stock
          <Input
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            inputMode="numeric"
            className={`h-9 w-20 ${low ? "border-amber-400" : ""}`}
            aria-label={`Stock for ${product.name}`}
          />
        </label>
        <Button onClick={save} disabled={!dirty || pending} size="sm" className="h-9">
          {pending ? <Loader2 className="size-4 animate-spin" /> : dirty ? "Save" : <Check className="size-4" />}
        </Button>
      </div>
    </div>
  )
}

export function InventoryTable({ products }: { products: Product[] }) {
  return (
    <div className="flex flex-col gap-3">
      {products.map((p) => (
        <Row key={p.id} product={p} />
      ))}
    </div>
  )
}
