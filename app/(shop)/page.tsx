import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ProductFrame } from "@/components/shop/product-frame"
import { ProductCard } from "@/components/shop/product-card"
import { BrandRow } from "@/components/shop/brand-row"
import { CollectionTiles } from "@/components/shop/collection-tiles"
import { Glint } from "@/components/shop/glint"
import { getAllProducts, getFeaturedProducts, summariseCollections } from "@/lib/products"
import { brandForCollection, collectionHref, getBrands, primaryBrand } from "@/lib/brands"
import { accentVars, featuredWorlds, heroWorld } from "@/lib/worlds"
import { getShopContext } from "@/lib/i18n/server"
import { cheapestShippingCents } from "@/lib/shipping"
import { cn } from "@/lib/utils"

// Storefront data is live (stock is edited in the back office), so this page is
// rendered per request rather than prerendered at build time.
export const dynamic = "force-dynamic"

/**
 * The home page.
 *
 *   1  Hero          a WORLD, not the company
 *   2  The house     the seal and the brands it endorses
 *   3  Selected      a curated shelf, then a quieter route to the rest
 *   4  Collections   the featured worlds, with the full index one link away
 *   5  Delivery      a hairline row
 *
 * The hero leads with a collection because the first thing a visitor meets
 * should be somewhere to GO rather than a description of a business — an
 * org-chart statement above the fold is what made the page read corporate. The
 * company relationship is not lost, it simply sits one section lower, where the
 * seal and the brand plate say it properly.
 *
 * No copy, product, price or photograph is invented anywhere on this page.
 * Every string is a dictionary key that exists in both languages, every image
 * is a catalogue row, and the hero's collection description stays absent until
 * the client writes one — see `World.storyKey` in lib/worlds.ts.
 */
export default async function HomePage() {
  const [featured, all, { t, money }] = await Promise.all([
    getFeaturedProducts(),
    getAllProducts(),
    getShopContext(),
  ])

  const brand = primaryBrand()

  // ------------------------------------------------------------------- hero
  // The hero's subject is a world. Its picture is a real product from that
  // world, preferring a featured one so the shelf and the hero agree.
  const world = heroWorld()
  const inWorld = world ? all.filter((p) => p.collection === world.collection) : []
  const heroProduct =
    inWorld.find((p) => featured.some((f) => f.id === p.id)) ?? inWorld[0] ?? all[0]

  // -------------------------------------------------------------- selected
  // Curated, from the existing `featured` flag — the back office already edits
  // it, and no schema change is involved. Everything else falls to the quieter
  // shelf beneath, capped so the page does not grow with the catalogue.
  const selected = featured.slice(0, 4)
  const more = all.filter((p) => !selected.some((s) => s.id === p.id)).slice(0, 4)

  // ------------------------------------------------------------- the worlds
  const featuredNames = new Set(featuredWorlds().map((w) => w.collection.toLowerCase()))
  const allCollections = summariseCollections(all)
  const leadCollections = allCollections.filter((c) => featuredNames.has(c.name.toLowerCase()))
  const collections = leadCollections.length > 0 ? leadCollections : allCollections.slice(0, 3)

  const counts: Record<string, number> = {}
  for (const b of getBrands()) counts[b.id] = 0
  for (const p of all) {
    const id = brandForCollection(p.collection)?.id
    if (id && id in counts) counts[id] += 1
  }

  return (
    <>
      {/* ================================================================ HERO

          An asymmetric split: type in the calm on the left, the photograph
          taking the larger share and bleeding past the container on the right.

          Setting type over photography is a gamble with imagery nobody has seen
          yet; the split protects the typography at every width while still
          handing the picture the majority. The image corner is 5px — nearly
          square, because a crisp edge reads gallery and a soft one reads app. */}
      <section
        style={world ? accentVars(world.collection) : undefined}
        className="grid items-center gap-9 pb-16 pt-2 md:grid-cols-[minmax(0,48fr)_minmax(0,52fr)] md:gap-0 md:pb-28 md:pt-6 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]"
      >
        {/* On a phone the picture leads — it is the loudest thing the page has. */}
        <div className="relative order-first px-5 md:order-last md:pl-10 md:pr-0">
          {/* The bloom, carrying this world's own light. Painted first and the
              picture lifted above it: a negatively stacked child would be
              hidden behind the opaque page ground. */}
          <span
            aria-hidden
            className="bloom-lavender pointer-events-none absolute -bottom-14 -left-14 -top-10 right-0 blur-2xl md:-bottom-28 md:-left-40 md:-top-16"
          />
          {heroProduct && (
            <Link
              href={`/products/${heroProduct.slug}`}
              aria-label={heroProduct.name}
              className="relative block"
            >
              <ProductFrame
                src={heroProduct.imageUrl}
                alt={heroProduct.name}
                priority
                sizes="(max-width: 767px) 92vw, 56vw"
                shape="plain"
                mat="none"
                tint="bg-card"
                edge="border-border"
                // 4:5 on a phone, square from md. Measured against a 4:5 desktop
                // variant at 1280x800: square ends the hero at 778px, entirely
                // above the fold, where 4:5 runs to 947px and crops the
                // merchandise harder for no compositional gain.
                ratio="aspect-[4/5] md:aspect-square"
                className="reveal shadow-[0_30px_70px_-40px_var(--shadow-hero)]"
                mediaClassName="float"
              />
            </Link>
          )}
        </div>

        <div
          className="reveal px-5 md:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] md:pr-10"
          style={{ animationDelay: "120ms" }}
        >
          <p className="eyebrow eyebrow-rule">
            {/* The brand sits above the world's name, so Company → Brand →
                Collection is legible from the first line of the page. */}
            {brand ? `${brand.name} · ${t("home.hero.eyebrow")}` : t("home.hero.eyebrow")}
            <Glint size={11} className="ml-1 text-[color:var(--world-accent-deep,var(--lavender-deep))]" />
          </p>

          {world ? (
            <>
              {/* A collection name is often a single word, so it takes a larger
                  step than the old two-clause company headline did. */}
              <h1 className="mt-4 text-balance font-serif text-[2.75rem] font-normal leading-[1.0] sm:text-[3.4rem] md:mt-5 md:text-[3.25rem] lg:text-[4.25rem] xl:text-[4.75rem]">
                {world.collection}
              </h1>

              {/* CLIENT COPY SLOT — renders nothing until the client writes this
                  world's description. No placeholder sentence is authored on
                  their behalf. */}
              {world.storyKey && (
                <p className="mt-5 max-w-[34ch] text-body leading-relaxed text-muted-foreground">
                  {t(world.storyKey)}
                </p>
              )}

              {/* A fact, not a claim: the live count of pieces in this world.
                  It also gives the column a third element while the description
                  slot is empty — without it a one-word collection name leaves
                  the type side of the hero looking unfinished. */}
              {inWorld.length > 0 && (
                <p className="mt-5 text-eyebrow font-medium uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
                  {inWorld.length} {t(inWorld.length === 1 ? "common.piece" : "common.pieces")}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  href={collectionHref(world.collection)}
                  className="inline-flex h-12 items-center rounded-full bg-primary px-7 text-eyebrow font-medium uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/88"
                >
                  {t("home.hero.cta")}
                </Link>
                <Link
                  href="/products"
                  data-gold-link
                  className="text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink underline decoration-accent decoration-1 underline-offset-[7px] transition-colors"
                >
                  {t("nav.products")}
                </Link>
              </div>
            </>
          ) : (
            /* No world configured — fall back to the company statement rather
               than rendering an empty hero. */
            <>
              <h1 className="mt-4 text-balance font-serif text-[2.4rem] font-normal leading-[1.02] sm:text-[2.9rem] md:mt-5 md:text-[2.75rem] lg:text-[3.5rem] xl:text-display">
                {t("home.title.a")} <em className="font-light italic">{t("home.title.b")}</em>
              </h1>
              <div className="mt-8">
                <Link
                  href="/products"
                  className="inline-flex h-12 items-center rounded-full bg-primary px-7 text-eyebrow font-medium uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/88"
                >
                  {t("home.cta.shop")}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ============================================================== BRANDS

          The company relationship, one section below the hero: the seal, then
          the brands it endorses. Moving the hero to a world did not cost this —
          it gave it a section of its own instead of an above-the-fold headline. */}
      <div className="relative isolate">
        <span
          aria-hidden
          className="bloom-lavender pointer-events-none absolute left-1/2 top-0 h-52 w-72 -translate-x-1/2 blur-2xl md:h-60 md:w-96"
        />
        <div className="relative">
          <BrandRow products={all} counts={counts} bandClassName="night" />
        </div>
      </div>

      {/* ============================================================ SELECTED

          Curation, not inventory. A shelf that shows everything reads as a
          warehouse; a short shelf of chosen pieces reads as a boutique — and
          the choosing already happens in the back office, through the existing
          `featured` flag. Three across at most, so each piece has room. */}
      {selected.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-section md:px-8 md:pb-section-lg">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">{t("home.featured.eyebrow")}</p>
              <h2 className="mt-3 font-serif text-h3 font-normal md:text-h2">
                {t("home.featured.title")}
              </h2>
            </div>
            <Link
              href="/products"
              data-gold-link
              className="hidden shrink-0 items-center gap-1.5 text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink underline decoration-transparent decoration-1 underline-offset-[7px] transition-colors hover:decoration-current sm:flex"
            >
              {t("common.viewAll")} <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div
            className={cn(
              "mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:mt-14 md:gap-x-10",
              selected.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3",
            )}
          >
            {selected.map((product, i) => (
              <ProductCard key={product.id} product={product} priority={i < 2} />
            ))}
          </div>

          {/* ------------------------------------------------ the quieter route

              Deliberately subordinate: a plain label rather than a section
              heading, tighter columns, and the catalogue one tap away. The
              hierarchy is the merchandising. */}
          {more.length > 0 && (
            <div className="mt-16 border-t border-border pt-9 md:mt-24 md:pt-12">
              <p className="text-eyebrow font-medium uppercase tracking-[0.2em] text-muted-foreground">
                {t("home.more.title", { brand: brand?.name ?? "" })}
              </p>

              {/* Flex rather than grid: with two remaining pieces a four-column
                  grid stretched them to the width of the curated shelf above,
                  inverting the hierarchy the section exists to create. Fixed
                  basis keeps them small and left-aligned at any count. */}
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-10 md:mt-8 md:gap-x-6">
                {more.map((product) => (
                  <div
                    key={product.id}
                    className="w-[calc(50%-0.625rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <Link
            href="/products"
            className="mt-10 flex h-12 items-center justify-center rounded-full border border-border text-eyebrow font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-secondary/50 md:mt-12 md:w-fit md:px-8"
          >
            {t("home.featured.all")}
          </Link>
        </section>
      )}

      {/* ========================================================= COLLECTIONS

          The FEATURED worlds only. The full directory lives at /collections,
          which is what keeps this section composed once the catalogue carries
          thirty collections instead of three. Each doorway is lit by its own
          world's accent — lavender for the house today, and one word in
          lib/worlds.ts away from something else when a licensed world lands. */}
      {collections.length > 0 && (
        <section
          id="collections"
          className="mx-auto max-w-6xl scroll-mt-[calc(var(--header-h)+1rem)] px-5 py-section md:px-8 md:py-section-lg"
          data-reveal
        >
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow eyebrow-rule">
                {t("home.collections.eyebrow")}
                <Glint size={10} className="ml-1 text-[color:var(--lavender-deep)]" />
              </p>
              <h2 className="mt-3 font-serif text-h3 font-normal md:text-h2">
                {t("home.collections.title")}
              </h2>
            </div>
            <Link
              href="/collections"
              data-gold-link
              className="hidden shrink-0 items-center gap-1.5 text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink underline decoration-transparent decoration-1 underline-offset-[7px] transition-colors hover:decoration-current sm:flex"
            >
              {t("home.collections.link")} <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <CollectionTiles
            className="mt-8 md:mt-14"
            collections={collections}
            countLabel={(n) => `${n} ${t(n === 1 ? "common.piece" : "common.pieces")}`}
          />

          <Link
            href="/collections"
            className="mt-10 flex h-12 items-center justify-center rounded-full border border-border text-eyebrow font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-secondary/50 sm:hidden"
          >
            {t("home.collections.link")}
          </Link>
        </section>
      )}

      {/* ============================================================ DELIVERY

          The one piece of commerce plumbing that stays on the home page, set as
          a hairline row rather than a coloured band. Every figure comes from
          lib/shipping, and the region is still changed from the header chip,
          the product page, the bag and checkout — nothing was removed, it
          simply stopped opening the page. */}
      <section className="mx-auto max-w-6xl px-5 pb-section md:px-8 md:pb-section-lg" data-reveal>
        <div className="hairline" aria-hidden />
        <div className="grid gap-8 py-10 sm:grid-cols-3 md:gap-12">
          <Assurance title={t("home.assure.cod.title")}>{t("home.assure.cod.body")}</Assurance>
          <Assurance
            title={t("home.assure.delivery.title", { amount: money(cheapestShippingCents()) })}
          >
            {t("home.assure.delivery.body")}
          </Assurance>
          <Assurance title={t("home.assure.regions.title")}>
            {t("home.assure.regions.body")}
          </Assurance>
        </div>
        <div className="hairline" aria-hidden />
      </section>
    </>
  )
}

function Assurance({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
        {title}
      </h3>
      <p className="mt-2.5 text-meta leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}
