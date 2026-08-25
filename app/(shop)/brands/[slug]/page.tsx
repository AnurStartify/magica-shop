import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ChevronLeft } from "lucide-react"

import { ProductCard } from "@/components/shop/product-card"
import { CollectionTiles } from "@/components/shop/collection-tiles"
import { getAllProducts, summariseCollections } from "@/lib/products"
import { brandForCollection, brandProductsHref, getBrand } from "@/lib/brands"
import { getShopContext } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const brand = getBrand(slug)
  return { title: brand?.name ?? "" }
}

/**
 * A brand hub — the middle level of Company → Brand → Collection → Product.
 *
 * It is where the hierarchy stops being an idea and becomes navigable: the
 * brand names itself, lists ITS collections, and shows a few of its products.
 * Everything on it is derived from the live catalogue through lib/brands, so
 * this same page serves brand two without a line of new code.
 *
 * Nothing here describes the brand. `Brand.description` is null until the
 * client writes it, and the page simply omits the paragraph — it does not
 * substitute one.
 */
export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const brand = getBrand(slug)
  if (!brand) notFound()

  const [all, { t }] = await Promise.all([getAllProducts(), getShopContext()])
  const mine = all.filter((p) => brandForCollection(p.collection)?.id === brand.id)
  const collections = summariseCollections(mine)
  const shelf = mine.slice(0, 4)

  return (
    <div className="pb-section md:pb-section-lg">
      {/* -------------------------------------------------------------- Header */}
      {/* night-deep, not a bare surface: see app/globals.css. The masthead is
          now plum rather than obsidian, and a coloured ground with no light in
          it reads as a panel someone tinted. */}
      <section className="night-deep border-b border-border bg-surface-dark text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-16">
          <Link
            href="/brands"
            className="-ml-2 inline-flex h-11 items-center gap-1 rounded-full px-2 text-meta text-primary-foreground/70 transition-colors hover:text-primary-foreground"
          >
            <ChevronLeft className="size-4" />
            {t("brands.title")}
          </Link>

          <h1 className="mt-2 font-serif text-h2 font-normal tracking-[0.06em] md:text-h1">
            {brand.name}
          </h1>

          {brand.description && (
            <p className="mt-4 max-w-lg text-body leading-relaxed text-primary-foreground/75">
              {brand.description}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-5">
            {/* A gold text link rather than a gold pill: gold is the accent, and
                an accent used as a large fill stops being one. Same register as
                the brand plate on the home page. */}
            <Link
              href={brandProductsHref(brand)}
              className="inline-flex items-center gap-2 text-eyebrow font-medium uppercase tracking-[0.16em] text-accent underline decoration-accent/50 decoration-1 underline-offset-[7px] transition-colors hover:decoration-accent"
            >
              {t("brands.viewProducts")}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
            <span className="text-caption tabular-nums text-primary-foreground/50">
              {t("brands.count", { count: mine.length })}
            </span>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Collections */}
      <section className="mx-auto max-w-6xl px-5 py-section md:px-8 md:py-section-lg" data-reveal>
        <p className="eyebrow eyebrow-rule">{t("brands.collections")}</p>
        <h2 className="mt-2.5 font-serif text-h3 font-normal md:text-h2">
          {t("collections.title")}
        </h2>

        {collections.length > 0 ? (
          <CollectionTiles
            className="mt-6 md:mt-9"
            collections={collections}
            countLabel={(n) => `${n} ${t(n === 1 ? "common.piece" : "common.pieces")}`}
          />
        ) : (
          <p className="mt-4 max-w-md text-meta leading-relaxed text-muted-foreground">
            {t("brands.noCollections")}
          </p>
        )}
      </section>

      {/* ------------------------------------------------------------- Products */}
      {shelf.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-h3 font-normal md:text-h2">
              {t("home.featured.title")}
            </h2>
            <Link
              href={brandProductsHref(brand)}
              className="hidden shrink-0 items-center gap-1.5 text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink hover:underline sm:flex"
            >
              {t("common.viewAll")} <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:mt-14 md:grid-cols-3 md:gap-x-8">
            {shelf.map((product, i) => (
              <ProductCard key={product.id} product={product} priority={i < 2} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
