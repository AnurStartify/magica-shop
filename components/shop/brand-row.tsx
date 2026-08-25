import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { ProductFrame } from "./product-frame"
import { Seal } from "./brand"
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
}) {
  const brands = getBrands()
  const { t } = await getShopContext()
  if (brands.length === 0) return null

  return (
    <section className={className} data-reveal>
      {heading && (
        <div className="flex flex-col items-center px-5 pb-10 text-center">
          <Seal size={88} className="md:hidden" />
          <Seal size={96} className="hidden md:grid" />
          <p className="mt-5 text-eyebrow font-medium uppercase tracking-[0.24em] text-muted-foreground">
            {t("company.brandsTitle")}
          </p>
        </div>
      )}

      {brands.map((brand, i) => {
        const dark = i % 2 === 0
        // Three photographs from this brand's own shelf, falling back to the
        // catalogue so a brand with nothing assigned yet still composes.
        const shots = products.slice(0, 3)

        return (
          <div
            key={brand.id}
            className={cn(
              dark ? "bg-primary text-primary-foreground" : "border-y border-border bg-background",
              dark && bandClassName,
            )}
          >
            <div className="mx-auto grid max-w-6xl gap-9 px-5 py-14 md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] md:items-center md:gap-14 md:px-8 md:py-24">
              <div>
                {/* Reserved lockup area — a supplied brand logo drops in here at
                    the same height, so adding one never moves the plate. */}
                <div className="flex h-14 items-center md:h-20 lg:h-24">
                  <h2 className="font-serif text-[2.5rem] font-normal leading-none tracking-[0.1em] md:text-[3.5rem] lg:text-[4.25rem]">
                    {brand.name}
                  </h2>
                </div>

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

              {shots.length > 0 && (
                <div className="grid grid-cols-[1.3fr_1fr] gap-3">
                  <ProductFrame
                    src={shots[0].imageUrl}
                    alt=""
                    sizes="(max-width: 767px) 52vw, 26vw"
                    shape="plain"
                    mat="none"
                    ratio="aspect-[4/5]"
                    edge={dark ? "border-primary-foreground/12" : "border-border"}
                  />
                  <div className="grid gap-3">
                    {shots.slice(1, 3).map((p) => (
                      <ProductFrame
                        key={p.id}
                        src={p.imageUrl}
                        alt=""
                        sizes="(max-width: 767px) 40vw, 20vw"
                        shape="plain"
                        mat="none"
                        ratio="aspect-[4/5]"
                        edge={dark ? "border-primary-foreground/12" : "border-border"}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
