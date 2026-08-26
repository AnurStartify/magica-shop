import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ProductFrame, type FrameImage } from "./product-frame"
import { Seal } from "./brand"
import { Glint } from "./glint"
import { Starfield } from "./starfield"
import { byEditorialScale } from "@/lib/product-art"
import { getBrands, brandHref } from "@/lib/brands"
import type { PublicProduct } from "@/lib/products"
import { getShopContext } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

/**
 * The band that names the brands the company represents.
 *
 * This is the structural centre of the whole brief. Premium Brand Trading is
 * not EGAN — it is a house that represents EGAN today and more brands later —
 * and a repeating plate IS that architecture, which is why building the slot
 * matters more than how much is in it right now.
 *
 * The seal sits directly above the plates, because a trading house's entire
 * proposition is ENDORSEMENT: a mark of endorsement placed over the brands it
 * endorses is the medallion doing real work rather than decorating a corner,
 * and it is why the logo does not need redesigning to sit well here.
 *
 * Each brand takes a full-width plate, grounds alternating obsidian / ivory.
 * One plate reads as a considered statement rather than an empty grid cell;
 * several read as a rhythm. Adding brand two is a line of configuration in
 * lib/brands.ts and nothing else.
 *
 * Every brand is a TYPOGRAPHIC lockup inside a reserved fixed-height area. No
 * logo is drawn, because we have not been given one and inventing a mark for a
 * real brand is not ours to do; when the client supplies an asset it drops into
 * `Brand.logoUrl` and lands in the same reserved area with no reflow.
 * `Brand.description` renders only once the client has written it — there is no
 * placeholder sentence about what EGAN is.
 */
export async function BrandRow({
  products,
  counts,
  className,
  heading = true,
  bandClassName,
  night = false,
  imageFor,
}: {
  /** Real catalogue rows. Three per plate — a brand's own merchandise beside its name. */
  products: PublicProduct[]
  /** Live product count per brand id. */
  counts?: Record<string, number>
  className?: string
  /** The seal + "the brands we represent" line. Off where the page already says it. */
  heading?: boolean
  /** Extra classes on each dark plate — lets a surface give the band depth. */
  bandClassName?: string
  /**
   * The night register: a warm window upper-left, a masked starfield, a horizon
   * under the masthead, one lit object and two receding panes, and far more
   * air. Off by default, so the approved live band does not move.
   */
  night?: boolean
  /** Substitute photograph per product. Undefined on the live site. */
  imageFor?: (product: PublicProduct) => FrameImage | undefined
}) {
  const brands = getBrands()
  const { t } = await getShopContext()
  if (brands.length === 0) return null

  return (
    <section className={className} data-reveal>
      {heading && (
        <div className="flex flex-col items-center px-5 pb-12 pt-14 text-center md:pb-16 md:pt-20">
          <Seal size={96} mdSize={116} />
          <p className="mt-5 text-eyebrow font-medium uppercase tracking-[0.24em] text-muted-foreground">
            {t("company.brandsTitle")}
          </p>
        </div>
      )}

      {/* THE SEAM, at the ivory-to-plum boundary.

          This section opens on IVORY — the seal and its line sit on the page
          ground — and the plum does not start until the first plate below.
          `.dusk` on the home page wraps the whole section, so the seam it hung
          above itself was darkening ivory two hundred pixels before the dark
          band began, which is what read as a muddy grey smear with a hard edge.

          Rendered here instead, and translated fully clear of the plate, so it
          overlays the last 5rem of ivory and occupies no layout at all. Gated on
          `night`, so /brands and /company — which pass heading={false} and open
          straight onto a plate — are untouched. */}
      <div className="relative">
        {night && (
          <span
            aria-hidden
            className="dusk-seam pointer-events-none absolute inset-x-0 top-0 -translate-y-full"
          />
        )}
        {brands.map((brand, i) => {
        const dark = i % 2 === 0
        // Three photographs from this brand's own shelf, falling back to the
        // catalogue so a brand with nothing assigned yet still composes.
        //
        // In the night register they are ordered by editorial scale, so the
        // large lit frame can never land on an image carrying a licensed
        // character or silhouette — at that size a product stops being
        // merchandise and becomes a motif. See lib/product-art.
        const shots = night ? byEditorialScale(products).slice(0, 3) : products.slice(0, 3)

        return (
          <div
            key={brand.id}
            className={cn(
              "relative isolate overflow-hidden",
              dark ? "bg-surface-dark text-primary-foreground" : "border-y border-border bg-background",
              dark && bandClassName,
              // One pixel of lavender along the top of the first plum plate.
              // A dark mass meeting a light ground with nothing on the join
              // reads as a cut; an edge that catches a little of the room's
              // light reads as a surface. It is 14% of a value that is itself
              // desaturated, so it is felt rather than seen.
              dark && night && i === 0 &&
                "shadow-[inset_0_1px_0_color-mix(in_oklab,var(--lavender)_14%,transparent)]",
            )}
          >
            {dark && night && (
              <>
                {/* THE WINDOW — the band's light source, upper LEFT, where the
                    lamp is in all six catalogue photographs. Blurred far past
                    recognition: at 54px nobody sees a rectangle, they register
                    that the light comes from somewhere. This is the
                    castle-lights moment, and it is why there are no gold stars
                    anywhere — two warm points pulsing in a dark band is a string
                    of fairy lights, whereas one warm window means someone is
                    home, which is bedtime rather than outer space. */}
                <span
                  aria-hidden
                  className="window-glow pointer-events-none absolute left-[9%] top-[-4%] h-56 w-40 -rotate-6 opacity-[0.16] blur-[54px]"
                />
                {/* The sky, at QUARTER density and masked out of the centre
                    corridor so no mark can land on merchandise, inside a
                    letterform, or on a link.

                    Down from half. Eleven points read as a considered field;
                    six read as depth in the dark with nothing to count. The
                    brief rules out being overloaded with stars, and this is the
                    only place on the site that has any, so it should be the
                    quietest version of itself that still does its job. */}
                <Starfield density="quarter" className="sky-mask" />
              </>
            )}
            <div
              className={cn(
                "relative mx-auto grid max-w-6xl gap-9 px-5 md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] md:items-center md:gap-14 md:px-8",
                // Emptiness at this depth of colour is the entire luxury
                // argument; a crowded plum band is a promo banner.
                dark && night ? "py-24 md:py-44" : "py-14 md:py-24",
              )}
            >
              <div>
                {dark && night && (
                  <Glint size={13} className="mb-6 text-[color:var(--lavender-deep)]" />
                )}

                {/* Reserved lockup area — a supplied brand logo drops in here at
                    the same height, so adding one never moves the plate. */}
                <div className="flex h-14 items-center md:h-20 lg:h-24">
                  <h2 className="font-serif text-[2.5rem] font-normal leading-none tracking-[0.1em] md:text-[3.5rem] lg:text-[4.25rem]">
                    {brand.name}
                  </h2>
                </div>

                {/* THE HORIZON. A masthead over a horizon is a place; a
                    masthead in space is a logo on a slide. */}
                {dark && night && <div className="hairline mt-6 w-[42%]" aria-hidden />}

                {brand.description && (
                  <p
                    className={cn(
                      "mt-4 max-w-[34ch] text-meta leading-relaxed",
                      dark ? "text-primary-foreground/70" : "text-muted-foreground",
                    )}
                  >
                    {brand.description}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    href={brandHref(brand)}
                    className="inline-flex items-center gap-2 text-eyebrow font-medium uppercase tracking-[0.16em] text-accent underline decoration-accent/50 decoration-1 underline-offset-[7px] transition-colors hover:decoration-accent"
                  >
                    {t("brands.viewProducts")}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  <span
                    className={cn(
                      "text-caption tabular-nums",
                      dark ? "text-primary-foreground/50" : "text-muted-foreground",
                    )}
                  >
                    {t("brands.count", { count: counts?.[brand.id] ?? 0 })}
                  </span>
                </div>
              </div>

              {shots.length > 0 &&
                (dark && night ? (
                  /* ONE object lit from the left, TWO receding into the dark.
                     The four-sided hairlines are gone: on a dark ground four
                     borders read as pictures stuck to a slab. One glow behind
                     the whole cluster rather than one per frame — three
                     individual glows is a jewellery-shop window, one is
                     moonlight. */
                  /* THE MOBILE RATIO IS ITS OWN DECISION.

                      One ratio served both widths, and on a phone that put the
                      gifting photograph — the only image on the site with a
                      person in it — at 208px inside a 335px container, with the
                      two receding panes at 107px beside it. The moment the
                      brief actually rests on was arriving as a thumbnail.

                      Below md the dominant frame now takes a larger share and
                      the gap tightens from 20px to 12px, which buys width from
                      spacing rather than only from the panes: the photograph
                      goes to roughly 233px, about 12% larger. The panes come
                      down to about 90px, which is consistent with what they
                      are — deliberately receding, not competing.

                      From md up the approved proportions are untouched. */
                  <div className="relative grid grid-cols-[1.85fr_0.72fr] gap-3 md:grid-cols-[1.55fr_0.8fr] md:gap-9">
                    <span
                      aria-hidden
                      className="bloom-lavender pointer-events-none absolute -inset-8 opacity-55 blur-3xl"
                    />

                    <ProductFrame
                      src={imageFor?.(shots[0])?.src ?? shots[0].imageUrl}
                      alt=""
                      sizes="(max-width: 767px) 52vw, 26vw"
                      shape="plain"
                      mat="none"
                      ratio="aspect-[4/5]"
                      fit={imageFor?.(shots[0])?.fit ?? "cover"}
                      crop={imageFor?.(shots[0])?.crop ?? "room"}
                      position={imageFor?.(shots[0])?.position}
                      edge="border-0 border-l border-l-[color-mix(in_oklab,var(--gold)_30%,transparent)]"
                      className="relative"
                    >
                      <Foot />
                    </ProductFrame>

                    {/* Two panes at two DISTANCES, not a tidy stack. The nearer
                        one is larger and brighter; the further one is smaller,
                        inset and dimmer, so the cluster has a foreground and a
                        background instead of a column of equals. */}
                    <div className="relative mt-16 grid gap-5 md:mt-24 md:gap-7">
                      {shots.slice(1, 3).map((p, j) => (
                        <ProductFrame
                          key={p.id}
                          src={imageFor?.(p)?.src ?? p.imageUrl}
                          alt=""
                          sizes="(max-width: 767px) 40vw, 20vw"
                          shape="plain"
                          mat="none"
                          ratio="aspect-[4/5]"
                          fit={imageFor?.(p)?.fit ?? "cover"}
                          crop={imageFor?.(p)?.crop ?? "room"}
                          position={imageFor?.(p)?.position}
                          className={
                            // The furthest pane was inset 18% from the left,
                            // which pushed its right edge flush to the
                            // container's own padding: the plum stopped being a
                            // ground the cluster sits in and became a margin
                            // the cluster was pressed against. Half the inset,
                            // and the difference is given back as air on the
                            // right.
                            j === 0
                              ? "relative opacity-[0.88]"
                              : "relative ml-[9%] mr-[6%] opacity-[0.66]"
                          }
                        >
                          <Foot />
                        </ProductFrame>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* THE CALM REGISTER — /brands and /company.

                     It ignored `imageFor` entirely and rendered
                     `product.imageUrl` raw. On the live catalogue that was
                     harmless, because those renders are objects photographed in
                     rooms. Under the EGAN content overlay it is not: those rows
                     resolve to CUT-OUTS ON PURE WHITE, and this plate's ground
                     is plum. Both pages were therefore showing three white
                     rectangles pasted onto a dark panel — precisely the failure
                     the night register was rebuilt to remove, reappearing on
                     the two pages that never got the rebuild.

                     Resolving through `imageFor` gives them the same in-context
                     photography the home page uses, with the same per-image
                     anchor. The layout is untouched; only what is inside the
                     frames changes. */
                  <div className="grid grid-cols-[1.3fr_1fr] gap-4">
                    <ProductFrame
                      src={imageFor?.(shots[0])?.src ?? shots[0].imageUrl}
                      alt=""
                      sizes="(max-width: 767px) 52vw, 26vw"
                      shape="plain"
                      mat="none"
                      ratio="aspect-[4/5]"
                      fit={imageFor?.(shots[0])?.fit}
                      crop={imageFor?.(shots[0])?.crop ?? "room"}
                      position={imageFor?.(shots[0])?.position}
                      edge={dark ? "border-primary-foreground/12" : "border-border"}
                    />
                    <div className="grid gap-4">
                      {shots.slice(1, 3).map((p) => (
                        <ProductFrame
                          key={p.id}
                          src={imageFor?.(p)?.src ?? p.imageUrl}
                          alt=""
                          sizes="(max-width: 767px) 40vw, 20vw"
                          shape="plain"
                          mat="none"
                          ratio="aspect-[4/5]"
                          fit={imageFor?.(p)?.fit}
                          crop={imageFor?.(p)?.crop ?? "room"}
                          position={imageFor?.(p)?.position}
                          edge={dark ? "border-primary-foreground/12" : "border-border"}
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )
        })}
      </div>
    </section>
  )
}

/**
 * The foot of a frame sinking into the night.
 *
 * An OVERLAY, not a mask. A mask fading the picture to transparent over a dark
 * ground leaves the cream ghosting through; painting the ground back over the
 * bottom of the picture actually joins the object to the floor it stands on.
 *
 * IT WAS TOO DEEP. At 38%, reaching full opacity at the base, better than a
 * third of every photograph was being painted out — on the dominant frame that
 * swallowed the linen runner and the toast, which are the details that make it
 * read as a room somebody eats in rather than as an object on a shelf. The job
 * is to SEAT the picture on the ground, not to consume it. 24%, and it stops
 * just short of full opacity, so the foot of the photograph is still legible
 * inside the fade instead of dissolving into the panel.
 */
function Foot() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] bg-[linear-gradient(to_top,color-mix(in_oklab,var(--surface-dark)_92%,transparent),color-mix(in_oklab,var(--surface-dark)_40%,transparent)_52%,transparent)]"
    />
  )
}
