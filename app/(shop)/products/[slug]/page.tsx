import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ChevronLeft, Truck, Wallet, Sparkle } from "lucide-react"
import { AddToCartButton } from "@/components/shop/add-to-cart-button"
import { ProductCard } from "@/components/shop/product-card"
import { getProductBySlug, getAllProducts } from "@/lib/products"
import { formatPrice } from "@/lib/format"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: "Not found — MAGICA" }
  return {
    title: `${product.name} — MAGICA`,
    description: product.description,
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const related = (await getAllProducts())
    .filter((p) => p.collection === product.collection && p.id !== product.id)
    .slice(0, 3)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <Link
        href="/products"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        Back to shop
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="arch-soft relative aspect-[4/5] overflow-hidden border border-accent/25 bg-secondary shadow-[0_30px_60px_-30px_rgba(23,27,46,0.4)]">
            <Image
              src={product.imageUrl || "/placeholder.svg"}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className="hairline-left" />
            {product.collection}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-balance md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-3 font-serif text-3xl font-medium tabular-nums">{formatPrice(product.priceCents)}</p>

          <p className="mt-5 leading-relaxed text-foreground/80">{product.description}</p>

          {product.story && (
            <div className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent-foreground">
                <Sparkle className="size-3.5 fill-accent text-accent" />
                The story
              </p>
              <p className="mt-2 font-serif text-lg italic leading-relaxed text-pretty">{product.story}</p>
            </div>
          )}

          <div className="mt-5 text-sm">
            {product.stock > 0 ? (
              product.stock <= 20 ? (
                <span className="font-medium text-[color:var(--coral)]">
                  Only {product.stock} left — a limited run.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-[color:var(--fern)]">
                  <span className="size-1.5 rounded-full bg-[color:var(--fern)]" />
                  In stock, ready to ship
                </span>
              )
            ) : (
              <span className="text-muted-foreground">Currently sold out.</span>
            )}
          </div>

          <div className="mt-6">
            <AddToCartButton product={product} withQuantity />
          </div>

          {/* Delivery & payment reassurance */}
          <div className="mt-8 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 size-5 shrink-0 text-accent-foreground" />
              <div className="text-sm">
                <p className="font-medium">Delivery from €3.95</p>
                <p className="text-muted-foreground">
                  Germany, the EU &amp; worldwide. Free over your region&apos;s threshold — chosen at checkout.
                </p>
              </div>
            </div>
            <div className="mt-4 h-px bg-border" />
            <div className="mt-4 flex items-start gap-3">
              <Wallet className="mt-0.5 size-5 shrink-0 text-accent-foreground" />
              <div className="text-sm">
                <p className="font-medium">Cash on delivery</p>
                <p className="text-muted-foreground">Pay in cash when your order arrives — no card needed.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl md:text-3xl">More from {product.collection}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
