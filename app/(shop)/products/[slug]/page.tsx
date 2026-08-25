import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft, Sparkle, ArrowRight } from "lucide-react"

import { ProductGallery } from "@/components/shop/product-gallery"
import { ProductBuyPanel } from "@/components/shop/product-buy-panel"
import { ProductCard } from "@/components/shop/product-card"
import { getProductBySlug, getAllProducts } from "@/lib/products"
import { brandForCollection, brandHref, collectionHref } from "@/lib/brands"
import { getShopContext } from "@/lib/i18n/server"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}
  // The title template in app/layout.tsx appends the COMPANY name, so the
  // product line stays about the product and the brand it belongs to.
  const brand = brandForCollection(product.collection)
  return {
    title: brand ? `${product.name} — ${brand.name}` : product.name,
    description: product.description,
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, { t, money }] = await Promise.all([getProductBySlug(slug), getShopContext()])
  if (!product) notFound()

  const brand = brandForCollection(product.collection)

  // Same collection first, then the rest of the shelf — all real catalogue rows.
  const others = (await getAllProducts()).filter((p) => p.id !== product.id)
  const sameCollection = others.filter((p) => p.collection === product.collection)
  const related = [
    ...sameCollection,
    ...others.filter((p) => p.collection !== product.collection),
  ].slice(0, 4)
  // Label the rail by collection only when it genuinely is one collection, so
  // it never makes a claim it is not keeping.
  const relatedIsCollection = related.length > 0 && related.every((p) => p.collection === product.collection)

  return (
    <div className="mx-auto max-w-6xl pb-section pt-2 md:pb-section-lg md:pt-8">
      <div className="px-5 md:px-8">
        <Link
          href={collectionHref(product.collection)}
          className="-ml-2 inline-flex h-11 items-center gap-1 rounded-full px-2 text-meta text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          {product.collection}
        </Link>
      </div>

      <div className="mt-1 px-5 md:mt-5 md:grid md:grid-cols-2 md:gap-10 md:px-8 lg:gap-14">
        {/* ------------------------------------------------------------ Gallery */}
        <div className="md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:self-start">
          <ProductGallery images={[product.imageUrl]} alt={product.name} />
        </div>

        {/* --------------------------------------------------------- Buy column */}
        <div className="mt-6 flex flex-col md:mt-0">
          {/* Two levels of trail, both links: this is where Company → Brand →
              Collection stops being an idea and becomes visible at the moment
              of highest intent. It degrades to the collection alone when a
              collection has no brand, which is exactly the old line. */}
          <nav className="eyebrow" aria-label={t("nav.primary")}>
            {brand && (
              <>
                <Link href={brandHref(brand)} className="hover:text-foreground">
                  {brand.name}
                </Link>
                <span className="text-gold-ink" aria-hidden>
                  ·
                </span>
              </>
            )}
            <Link href={collectionHref(product.collection)} className="hover:text-foreground">
              {product.collection}
            </Link>
          </nav>

          <h1 className="mt-3 text-balance font-serif text-h2 font-normal leading-[1.08] md:mt-4 md:text-[2.4rem] lg:text-h1">
            {product.name}
          </h1>

          <p className="mt-3 font-serif text-h3 font-medium tabular-nums">
            {money(product.priceCents)}
          </p>
          <p className="mt-1 text-caption text-muted-foreground">{t("product.priceNote")}</p>

          <p className="mt-4 text-body leading-relaxed text-foreground/80">{product.description}</p>

          {/* Quantity, Add to bag, delivery for the selected region, sticky bar. */}
          <ProductBuyPanel product={product} />

          {/* ------------------------------------------------------------ Story */}
          {product.story && (
            <div className="mt-6">
              <div className="hairline" aria-hidden />
              <p className="mt-4 flex items-center gap-1.5 text-eyebrow font-semibold uppercase tracking-[0.14em] text-gold-ink">
                <Sparkle className="size-3 text-accent" aria-hidden />
                {t("product.story")}
              </p>
              <p className="mt-2 text-pretty font-serif text-lead italic leading-relaxed">
                {product.story}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- Related */}
      {related.length > 0 && (
        <section className="mt-12 md:mt-section-lg">
          <div className="flex items-end justify-between gap-4 px-5 md:px-8">
            <div className="min-w-0">
              <p className="eyebrow">{t("product.keepLooking")}</p>
              <h2 className="mt-2.5 font-serif text-h3 font-normal md:text-h2">
                {relatedIsCollection
                  ? t("product.moreFrom", { collection: product.collection })
                  : t("product.related")}
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden shrink-0 items-center gap-1 text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink hover:underline sm:flex"
            >
              {t("common.viewAll")} <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* The rail breaks out of the page's own padding on phones, so the
              peeked card runs to the screen edge and reads as "scroll me"
              rather than as a card that has been cut off. From md it is a grid
              — two across on a tablet, where four made each product ~120px. */}
          <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 scroll-pl-4 [scrollbar-width:none] md:mt-9 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-8 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
            {related.map((p) => (
              <div key={p.id} className="w-[45vw] max-w-[200px] shrink-0 snap-start md:w-auto md:max-w-none">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Clearance for the sticky Add bar. */}
      <div className="h-[4.5rem] md:hidden" aria-hidden />
    </div>
  )
}
