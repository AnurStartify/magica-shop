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
import { byEditorialScale, editorialScale } from "@/lib/product-art"
import {
  collectionImage,
  editorialImage,
  frameProps,
  inContextImage,
  productImage,
} from "@/lib/imagery"
import { getShopContext } from "@/lib/i18n/server"
import { cheapestShippingCents } from "@/lib/shipping"
import { cn } from "@/lib/utils"

// Storefront data is live (stock is edited in the back office), so this page is
// rendered per request rather than prerendered at build time.
export const dynamic = "force-dynamic"

/**
 * The home page.
 *
 *   1  Hero                 a WORLD, not the company
 *   2  The house            the seal and the brands it endorses
 *   3  Selected             a curated shelf, then a quieter route to the rest
 *   4  Collection in focus  one world's picture and name, then its own pieces
 *   5  Collections          the featured worlds, the full index one link away
 *   6  Atmosphere           one full-bleed room, carrying no type
 *   7  Delivery             a hairline row
 *
 * STORY -> WORLD -> COLLECTION -> PRODUCT. The page is ordered so a visitor is
 * shown somewhere to GO before they are shown anything to buy: the hero leads
 * with a collection rather than with a description of a business, because an
 * org-chart statement above the fold is what made this page read corporate. The
 * company relationship is not lost — it sits one section lower, where the seal
 * and the brand plate say it properly.
 *
 * Sections 4 and 6 are the ones that turn a banner-plus-grids page into an
 * editorial one. Four answers "why should I care about this collection?" before
 * "how much is it?", by putting a collection's picture and its products
 * together rather than treating them as alternatives. Six is a room with no
 * type on it at all, low on the page, because the brief's own instruction is
 * that photography carries the children's feeling — so a slot exists to let it.
 *
 * No copy, product or price is invented anywhere on this page. Every string is
 * a dictionary key that exists in both languages, every product is a catalogue
 * row at its real price linking to its real page, and the hero's collection
 * description stays absent until the client writes one — see `World.storyKey`
 * in lib/worlds.ts.
 *
 * The PHOTOGRAPHY is the one outstanding piece, and it resolves through
 * lib/imagery.ts in three layers: the client's own approved assets first, the
 * borrowed EGAN reference comps second (local design review only, off unless a
 * developer sets PREVIEW_IMAGERY=true), and the catalogue's own renders last.
 * Every slot therefore resolves to something committed — no production route
 * depends on a file that is not in the repository, and no layout moves when the
 * comps are off.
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
  //
  // Chosen through the curated editorial table, not by featured-ness alone: at
  // 56vw a licensed product stops being merchandise and becomes a motif, and
  // three of the six images carry a character, a castle or an ears silhouette.
  // "lead" images are the ones verified clear of all of that.
  const ranked = byEditorialScale(inWorld.length ? inWorld : all)
  const heroProduct =
    ranked.find(
      (p) => featured.some((f) => f.id === p.id) && editorialScale(p.imageUrl) === "lead",
    ) ??
    ranked[0] ??
    all[0]

  // -------------------------------------------------------------- selected
  // Curated, from the existing `featured` flag — the back office already edits
  // it, and no schema change is involved. Everything else falls to the quieter
  // shelf beneath, capped so the page does not grow with the catalogue.
  //
  // THE SCENE SLOT IS EDITORIAL, NOT MERCHANDISING.
  //
  // It is the one picture carrying the section, so it may only use an image
  // explicitly cleared for lead scale — see the EDITORIAL table in
  // lib/product-art. None of the featured products is lead-marked (three carry
  // a character, a castle or an ears silhouette, and the fourth carries castle
  // line-art), so the slot is filled from the lead-eligible pool instead, minus
  // whatever the hero already used. It is still a real product at a real price
  // linking to its real page — only the choice of picture is editorial.
  //
  // If nothing is lead-eligible the scene is simply skipped and the shelf falls
  // back to a uniform four-up. A composition is never worth promoting an image
  // past the guard.
  const sceneProduct = all.find(
    (p) => editorialScale(p.imageUrl) === "lead" && p.id !== heroProduct?.id,
  )
  const plates = featured
    .filter((p) => p.id !== sceneProduct?.id)
    .slice(0, sceneProduct ? 3 : 4)
  const selected = sceneProduct ? [sceneProduct, ...plates] : plates
  const more = all.filter((p) => !selected.some((s) => s.id === p.id)).slice(0, 4)

  // ------------------------------------------------------------- the worlds
  const featuredNames = new Set(featuredWorlds().map((w) => w.collection.toLowerCase()))
  const allCollections = summariseCollections(all)
  const leadCollections = allCollections.filter((c) => featuredNames.has(c.name.toLowerCase()))
  const collections = leadCollections.length > 0 ? leadCollections : allCollections.slice(0, 3)

  // The hero's discovery strip. Siblings from this world first, topped up from
  // the rest of EGAN's shelf — every world currently holds only two pieces, and
  // a single 48px square floating under the CTA reads as an artefact rather
  // than as the border of small things the composition needs. Three or nothing.
  const discovery = [
    ...inWorld.filter((p) => p.id !== heroProduct?.id),
    ...all.filter((p) => p.id !== heroProduct?.id && p.collection !== world?.collection),
  ].slice(0, 3)

  // ------------------------------------------------------------- editorial
  // The four picture slots, each resolved against a real catalogue row so the
  // page survives the borrowed comps being switched off — which they are by
  // default, and always in production. See lib/imagery.ts for the order the
  // three layers resolve in.
  //
  // `atmosphere` is resolved WITHOUT a fallback on purpose. It is a photograph
  // of a room and the catalogue holds no rooms, so its section is gated on it
  // instead: a full-bleed 21:9 band with nothing in it is worse than no band.
  const heroArt = editorialImage("hero", heroProduct)
  const sceneArt = editorialImage("scene", sceneProduct)
  const atmosphereArt = editorialImage("atmosphere")

  // COLLECTION IN FOCUS — the hero world's own pieces, for the story block.
  const focusWorld = world
  const focusProducts = focusWorld
    ? all.filter((p) => p.collection === focusWorld.collection)
    : []
  const focusArt = editorialImage("focus", focusProducts[0])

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
      {/* The xl split is 46/54 rather than 44/56, and it exists to stop the
          headline getting NARROWER as the screen gets WIDER.

          The text column is a percentage of the viewport, but its left padding
          is pinned to the 72rem container — so past that width the padding
          grows by half of every extra pixel while the column grows by only
          0.44 of it. The content between them therefore shrinks: 435px at
          1152, 389px at 1920. Two more parts to the text column cancels the
          drift and holds the text at ~427px, the same measure it has at 1280,
          so the left column stays type rather than becoming margin.

          It costs the picture 38px at 1920 and it is still 1.9x the width of
          the text beside it, which is what keeps it the dominant element. */}
      <section
        style={world ? accentVars(world.collection) : undefined}
        className="relative isolate grid items-center gap-9 pb-16 pt-2 md:grid-cols-[minmax(0,48fr)_minmax(0,52fr)] md:gap-0 md:pb-28 md:pt-6 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] xl:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]"
      >
        {/* THE SKY. Ivory stops being paper and gains a top and a bottom: a warm
            glow rising from below the fold and a cool weight upper-LEFT, where
            the lamp is in all six catalogue photographs. Nobody identifies it;
            everybody feels the page has a horizon. The negative inset is held by
            the shell's overflow-x-clip. */}
        <span
          aria-hidden
          className="sky-day pointer-events-none absolute inset-x-[-50vw] -top-[var(--header-h)] bottom-0 -z-10"
        />
        {/* On a phone the picture leads — it is the loudest thing the page has. */}
        {/* THE RIGHT INSET, and it is the whole fix for the desktop balance.

            The two columns were anchored to DIFFERENT THINGS. The text column
            is pinned to the 72rem page container, which is right — it is what
            keeps the hero headline on the same left edge as every other section
            on the page. The picture was pinned to the VIEWPORT (pr-0). Below
            72rem the two agree; above it they diverge, and every pixel of that
            divergence was being paid twice: once as growing dead margin on the
            left, once as the photograph pressing against the glass on the
            right. At 1920 that is 416px of air on one side and none on the
            other, with the text column shrinking to 389px while the picture
            grew past 1000px.

            The inset is a QUARTER of the container margin, not half: the hero
            is meant to be asymmetric and the photograph is meant to bleed past
            the container — that is the approved composition and it survives.
            It just stops short of the edge now, so the whole hero reads as one
            centred spread with air on both sides rather than as type on the far
            left and a picture stuck to the far right.

            Below the container width the max() floor holds it at 1.25rem, so md
            and lg are untouched, and the phone layout never sees this at all. */}
        <div className="relative order-first px-5 md:order-last md:pl-10 md:pr-[max(1.25rem,calc((100vw-72rem)/4))]">
          {/* The bloom, carrying this world's own light. Painted first and the
              picture lifted above it: a negatively stacked child would be
              hidden behind the opaque page ground. */}
          <span
            aria-hidden
            className="bloom-lavender pointer-events-none absolute -bottom-14 -left-14 -top-10 right-0 blur-2xl md:-bottom-28 md:-left-40 md:-top-16"
          />
          {heroArt && (
            <Link
              href={world ? collectionHref(world.collection) : "/products"}
              aria-label={world ? world.collection : t("nav.products")}
              className="relative block"
            >
              <ProductFrame
                src={heroArt.src}
                alt=""
                priority
                sizes="(max-width: 767px) 92vw, 56vw"
                shape="plain"
                mat="none"
                tint="bg-card"
                edge="border-border"
                fit={heroArt.fit}
                // 4:5 on a phone, square from md. Measured against a 4:5 desktop
                // variant at 1280x800: square ends the hero at 778px, entirely
                // above the fold, where 4:5 runs to 947px and crops the
                // merchandise harder for no compositional gain.
                // THE CENTRAL MOVE, and it is a deletion. These photographs are
                // objects standing in real rooms; the focal crop zooms 1.06–1.40
                // into each to make the subject fill a plate, which deletes the
                // surface it stands on, its own photographed cast shadow and the
                // air above it. That is precisely why the hero read as a plate
                // rather than a place. "room" leaves the picture alone — and it
                // is already the correct setting for the client's incoming
                // lifestyle photography, with no further change needed here.
                crop={heroArt.crop}
                position={heroArt.position}
                ratio="aspect-[4/5] md:aspect-square"
                className="reveal shadow-[0_2px_2px_-1px_color-mix(in_oklab,var(--shadow-hero)_70%,transparent),0_30px_70px_-40px_var(--shadow-hero)]"
                mediaClassName="float"
              />
            </Link>
          )}
        </div>

        <div
          className="reveal px-5 md:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] md:pr-10"
          style={{ animationDelay: "120ms" }}
        >
          {/* THE PAGE'S ONE GOLD RULE. `.eyebrow-rule` is opt-in precisely so
              that it means "this is the page's opening statement" — the home
              page was carrying three of them, which is the state the class was
              introduced to end. The hero keeps it; the two sections below do
              not. */}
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

              {/* DISCOVERY, stated as a fact rather than as a sentence — no copy
                  may be written, so this says "there is more in here than you can
                  see" using only pictures that already exist and routes that
                  already work.

                  It is also the pacing of a picture book: one enormous object,
                  then a border of very small ones. Forty pixels against a 56vw
                  hero is roughly 14:1. No rotation on any of them — a tilted
                  photograph is scrapbook language and is the one gesture a
                  viewer can point at. */}
              {discovery.length >= 2 && (
                <div className="mt-11 flex items-center gap-3">
                  {/* The count, moved out of the storytelling slot. Under the
                      world's name it read as inventory; beside the pieces it
                      reads as "here is what is inside" — the same fact, doing
                      the opposite job. */}
                  {inWorld.length > 0 && (
                    <span className="mr-1 text-eyebrow font-medium uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
                      {/* With its noun. Set bare it renders as a lone "2" beside
                          three thumbnails, which reads as a stray digit rather
                          than as a count of anything. */}
                      {t("home.brands.pieces", { count: String(inWorld.length) })}
                    </span>
                  )}
                  {discovery.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      aria-label={p.name}
                      className="group"
                    >
                      <ProductFrame
                        {...frameProps(p)}
                        alt=""
                        sizes="48px"
                        shape="plain"
                        mat="none"
                        ratio="aspect-square"
                        tint="bg-card"
                        edge="border-border"
                        className="w-12 opacity-75 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      />
                    </Link>
                  ))}
                </div>
              )}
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
      {/* `dusk` fades the ivory into the plum above and below the band, so the
          two grounds meet as a horizon rather than as an edge. */}
      <div className="dusk relative isolate">
        {/* AMBIENT LIGHT, not a spotlight on the mark.

            This was a 208x288 box, and `.bloom-lavender` was drawing a circle
            sized to the farthest corner — so the gradient was still opaque when
            it reached the top and bottom edges and got cut off flat. What sat
            behind the seal was a soft-edged rectangle of lavender: a glow
            pasted behind a logo, which is the one thing a mark's clear space
            must never contain.

            The clipping is fixed in the class itself (`ellipse closest-side`).
            This element then stops being a shape near the mark and becomes the
            light of the room it stands in: much wider than it is tall, lifted
            above the seal so the falloff — not the centre — is what lands on
            the metal, a far larger blur, and taken down to 45% so it is
            temperature rather than colour. */}
        <span
          aria-hidden
          className="bloom-lavender pointer-events-none absolute left-1/2 top-[-1.5rem] h-64 w-[24rem] -translate-x-1/2 opacity-45 blur-[56px] md:h-72 md:w-[36rem] md:blur-[72px]"
        />
        <div className="relative">
          <BrandRow
            products={all}
            counts={counts}
            night
            bandClassName="night-deep"
            imageFor={(p) => inContextImage(p.slug)}
          />
        </div>
      </div>

      {/* ============================================================ SELECTED

          Curation, not inventory. A shelf that shows everything reads as a
          warehouse; a short shelf of chosen pieces reads as a boutique — and
          the choosing already happens in the back office, through the existing
          `featured` flag. Three across at most, so each piece has room.

          pt-section is not decoration, it is CLEARANCE. `.dusk::after` hangs
          3.5rem BELOW the brand band — that is the whole point of the seam —
          and this section carried no top padding at all, so "Selected" and its
          heading rendered inside an 18% plum wash while every other section on
          the page opens on clean ivory. 3.5rem is exactly the seam's height, so
          the heading now starts where the wash reaches zero. */}
      {selected.length > 0 && (
        <section className="relative isolate px-5 pb-section pt-section md:px-8 md:pb-section-lg md:pt-section-lg">
          {/* The shelf was landing on flat ivory between two atmospheric
              sections, which is what made the middle of the page revert to a
              catalogue. One low gold glow — warmth, no accent, nothing behind a
              product. */}
          <span
            aria-hidden
            className="sky-warm pointer-events-none absolute inset-x-[-50vw] inset-y-0 -z-10"
          />
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-4">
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

          {/* ONE SCENE, THREE PLATES.

              A uniform grid of identically cropped 4:5 plates is a stock list,
              and it was the most catalogue-like thing on the page — sitting
              right in the middle of it. The lead piece now runs landscape at
              double width with the focal crop switched OFF, so the surface it
              stands on and the air around it survive: the same discovery that
              transformed the hero, applied where the merchandise actually is.

              The other three stay exactly as approved — neutral, one optical
              scale, comparable prices. A grid of scenes would have no rhythm; a
              grid of plates with one scene in it is a spread. */}
          <div
            className={cn(
              "mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-x-5 gap-y-12 md:mt-14 md:gap-x-10",
              !sceneProduct && selected.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3",
            )}
          >
            {selected.map((product, i) => {
              const isScene = Boolean(sceneProduct) && i === 0
              return (
                <div key={product.id} className={cn(isScene && "col-span-2 md:row-span-1")}>
                  <ProductCard
                    product={product}
                    priority={i < 2}
                    scene={isScene}
                    image={isScene ? sceneArt : productImage(product.slug)}
                  />
                </div>
              )
            })}
          </div>

          {/* ------------------------------------------------ the quieter route

              Deliberately subordinate: a plain label rather than a section
              heading, tighter columns, and the catalogue one tap away. The
              hierarchy is the merchandising. */}
          {more.length > 0 && (
            <div className="mx-auto mt-16 max-w-6xl border-t border-border pt-9 md:mt-24 md:pt-12">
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
                    <ProductCard product={product} image={productImage(product.slug)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mx-auto max-w-6xl">
            <Link
              href="/products"
              className="mt-10 flex h-12 items-center justify-center rounded-full border border-border text-eyebrow font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-secondary/50 md:mt-12 md:w-fit md:px-8"
            >
              {t("home.featured.all")}
            </Link>
          </div>
        </section>
      )}

      {/* ================================================== COLLECTION IN FOCUS

          The reference site's strongest structural move, and the one thing our
          rhythm was missing: a collection is introduced by a PICTURE and a NAME,
          and its products follow immediately underneath. Narrative and
          merchandising as a couple rather than as alternatives — it answers
          "why should I care about this collection?" before "how much is it?".

          No copy is invented. The story paragraph renders only when the client
          fills in this world's storyKey; until then the photograph carries it. */}
      {focusWorld && focusProducts.length > 0 && (
        <section className="relative isolate pb-section md:pb-section-lg" data-reveal>
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="hairline" aria-hidden />
          </div>

          {/* A STORYBOOK SPREAD, not a two-column feature.

              The split was 55/45, which is the proportion of a magazine
              product feature: a picture and a column of type of almost equal
              weight, arguing with each other. An illustrated page does not do
              that — the picture takes the spread and the words sit quietly
              beside it.

              62/38 moves roughly 60px from the type to the photograph at every
              width above md. The picture gains presence, and the type gains
              something less obvious but more useful: at 371px instead of 464px
              the collection's name at 48px now nearly fills its measure, so it
              reads as a title rather than as a heading with room to spare. The
              same type, made larger by giving it less space.

              The pieces row below repeats this split exactly, so it still ends
              where the photograph ends. */}
          <div className="mx-auto mt-12 grid max-w-6xl gap-8 px-5 md:mt-16 md:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] md:items-end md:gap-14 md:px-8">
            <ProductFrame
              src={focusArt?.src ?? focusProducts[0].imageUrl}
              alt=""
              sizes="(max-width: 767px) 92vw, 55vw"
              shape="plain"
              mat="none"
              ratio="aspect-[4/3] md:aspect-[5/4]"
              fit={focusArt?.fit}
              crop={focusArt?.crop ?? "product"}
              position={focusArt?.position}
              edge="border-border"
              className="shadow-[0_28px_64px_-40px_var(--shadow-hero)]"
            />

            <div>
              {/* "Collection", not "Browse by collection": this block presents
                  ONE world editorially — its picture, its name, its pieces — and
                  it was carrying the same eyebrow as the browse index two screens
                  below. Reuses the hero's existing key, so no new copy is written
                  and both languages already hold the string.

                  No gold rule here either. See the hero. */}
              <p className="eyebrow">{t("home.hero.eyebrow")}</p>
              {/* 48px moves to lg. At md the type column is 246px wide and a
                  collection name at 3rem wrapped to three lines of five
                  characters — the narrower storybook column made a latent
                  tablet problem visible. 33px there, 48px once there is room
                  for it. */}
              <h2 className="mt-4 text-balance font-serif text-h2 font-normal leading-[1.04] lg:text-[3rem]">
                {focusWorld.collection}
              </h2>

              {/* CLIENT COPY SLOT — nothing is written on their behalf. */}
              {focusWorld.storyKey && (
                <p className="mt-5 max-w-[36ch] text-body leading-relaxed text-muted-foreground">
                  {t(focusWorld.storyKey)}
                </p>
              )}

              <Link
                href={collectionHref(focusWorld.collection)}
                data-gold-link
                className="mt-7 inline-flex items-center gap-2 text-eyebrow font-medium uppercase tracking-[0.16em] text-gold-ink underline decoration-accent decoration-1 underline-offset-[7px] transition-colors"
              >
                {t("home.hero.cta")}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* …and its products, immediately. This adjacency IS the idea.

              FLEX WITH A FIXED BASIS, not a four-column grid — the same pattern
              the "More from" shelf above already uses, and for the same reason.

              A grid gives every row to its items, so a world holding two pieces
              rendered two cards into a four-track row: half a row of cards and
              half a row of nothing, with the count deciding the composition.
              A fixed basis keeps a piece the same size whether the collection
              holds two of them or ten, and left-aligns them under the scene.

              It is also where the page's one genuinely magical device gets a
              second use. The hero pairs a 56vw photograph with 48px thumbnails
              — roughly 14:1, the pacing of a picture book: one enormous object,
              then a border of very small ones. Here a large scene is followed
              by pieces held deliberately small rather than stretched to fill.
              Same idea, quieter, and it needs no graphic to say it. */}
          {/* THE PIECES SIT IN THE SCENE'S OWN COLUMN.

              This row repeats the split above it verbatim —
              `55fr / 45fr` with the same `gap-14` — and puts the pieces in the
              first track, leaving the second empty. That is what makes them
              belong to the photograph: the row now ENDS where the scene ends,
              measured by the same grid rather than by a guess.

              It replaces a full-width row of quarter-width cards, which was a
              mistake worth naming. That pattern is borrowed from the "More
              from" shelf, where holding the pieces small IS the hierarchy
              because that shelf is deliberately subordinate. Here the pieces
              are the payoff of the section, and two of them at a quarter each
              left half the row — 560px at 1280 — visibly blank. It did not read
              as picture-book scale; it read as a row that had run out of
              products.

              Inside the track the basis is a half rather than a quarter, so two
              pieces fill it exactly: 2 x (50% - 1rem) + 2rem = 100%. The cards
              barely change size — 268px against 264px — but the void beside
              them is gone, and the relationship to the scene is now stated by
              the layout instead of implied.

              At other counts it still behaves: one piece is not stretched
              across the track, four become two calm rows beneath the scene.
              Below md the grid collapses to one column and the pieces go
              two-up at full width, exactly as before. */}
          <div className="mx-auto mt-12 grid max-w-6xl gap-8 px-5 md:mt-16 md:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] md:gap-14 md:px-8">
            <div className="flex flex-wrap gap-x-5 gap-y-10 md:gap-x-8">
              {focusProducts.slice(0, 4).map((product) => (
                <div
                  key={product.id}
                  className="w-[calc(50%-0.625rem)] md:w-[calc(50%-1rem)]"
                >
                  <ProductCard product={product} image={productImage(product.slug)} />
                </div>
              ))}
            </div>
          </div>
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
          // NO plum ground here, and the reason is measured rather than a
          // preference: tinting this section's ivory darkens the ground behind
          // its own type. At 3% the gold link and the piece counts fall below
          // WCAG AA (4.45:1 and 4.62:1 against a 4.5 floor); at 2% they pass but
          // the wash is imperceptible. There is no strength at which it is both
          // visible and accessible, so the section keeps the clean ivory and the
          // lit doorways carry the atmosphere on their own.
          className="relative isolate scroll-mt-[calc(var(--header-h)+1rem)] px-5 py-section md:px-8 md:py-section-lg"
          data-reveal
        >
          {/* DAWN. The mirror of the hero's sky: light re-entering from above
              after the night. Day, night, dawn — the visitor has travelled
              somewhere, without a word of copy. */}
          <span
            aria-hidden
            className="sky-dawn pointer-events-none absolute inset-x-[-50vw] inset-y-0 -z-10"
          />
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-4">
            <div className="min-w-0">
              {/* No gold rule — the hero owns the page's one opening mark. The
                  glint matches the hero's at 11px: two eyebrows in the same role
                  a pixel apart is the drift the type scale exists to stop. */}
              <p className="eyebrow">
                {t("home.collections.eyebrow")}
                <Glint size={11} className="ml-1 text-[color:var(--lavender-deep)]" />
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
            variant="worlds"
            imageFor={collectionImage}
            // "2 pieces" directly under a world name answers "how big is this
            // world?" with a bin size. Off here, kept on /collections where a
            // count is navigation rather than atmosphere.
            showCount={false}
            className="mx-auto mt-8 max-w-6xl md:mt-14"
            collections={collections}
            countLabel={(n) => `${n} ${t(n === 1 ? "common.piece" : "common.pieces")}`}
          />

          <Link
            href="/collections"
            className="mx-auto mt-10 flex h-12 max-w-6xl items-center justify-center rounded-full border border-border text-eyebrow font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-secondary/50 sm:hidden"
          >
            {t("home.collections.link")}
          </Link>
        </section>
      )}

      {/* =========================================================== ATMOSPHERE

          One full-bleed photograph of a real room, low on the page, carrying no
          type at all. The brief's own instruction is that photography carries
          the children's feeling — so this slot exists to let it, and setting
          type over an image we have not art-directed would be a gamble for no
          gain. When the client's own lifestyle photography arrives it replaces
          the src and nothing else moves. */}
      {atmosphereArt && (
      <section className="relative mb-section w-full overflow-hidden md:mb-section-lg" data-reveal>
        <span
          aria-hidden
          className="bloom-lavender pointer-events-none absolute -inset-x-10 -top-16 h-40 blur-3xl"
        />
        <ProductFrame
          src={atmosphereArt.src}
          alt=""
          sizes="100vw"
          shape="plain"
          mat="none"
          // The file is 1600x640 — 2.5:1. At 21:9 that is very nearly
          // native and nothing meaningful is lost. At 4:5 on a phone it was
          // filling a 0.8 frame from a 2.5 file, which discards SIXTY-EIGHT
          // PERCENT of the width: a narrow vertical core of a wide room, with
          // the jars and the counter that make it a kitchen cropped away. 3:2
          // is the widest shape that still reads as a band rather than a
          // letterbox sliver on a 390px screen, and it cuts the loss to 40%.
          ratio="aspect-[3/2] sm:aspect-[16/9] lg:aspect-[21/9]"
          fit={atmosphereArt.fit}
          crop="room"
          position={atmosphereArt.position}
          className="relative !rounded-none"
        />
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
      {/* Not gold. Cash-on-delivery, the delivery price and the regions are
          commerce plumbing — useful, and the least brand-carrying copy on the
          page. Three gold headings here were spending the accent on logistics
          while the seal and the product labels were trying to spend it on
          identity. Neutral, at the same size and tracking. */}
      <h3 className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h3>
      <p className="mt-2.5 text-meta leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}
