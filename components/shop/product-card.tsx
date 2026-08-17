import Link from "next/link"
import Image from "next/image"
import type { Product } from "@/lib/db/schema"
import { formatPrice } from "@/lib/format"

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0

  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col">
      <div className="relative transition-transform duration-500 ease-out group-hover:-translate-y-2">
        <div className="arch relative aspect-[4/5] overflow-hidden border border-border bg-card shadow-sm transition-shadow duration-500 group-hover:shadow-xl">
          <Image
            src={product.imageUrl || "/placeholder.svg"}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          {soldOut && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
              Sold Out
            </span>
          )}
        </div>
      </div>

      <p className="mt-3.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{product.collection}</p>
      <h3 className="mt-1 font-serif text-lg leading-tight text-pretty transition-colors group-hover:text-primary">
        {product.name}
      </h3>
      <p className="mt-1 font-serif text-[1.05rem] font-medium tabular-nums text-foreground">
        {formatPrice(product.priceCents)}
      </p>
    </Link>
  )
}
