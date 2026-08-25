import Link from "next/link"

import { ProductFrame } from "./product-frame"
import { collectionHref } from "@/lib/brands"
import { accentVars } from "@/lib/worlds"
import type { CollectionSummary } from "@/lib/products"
import { cn } from "@/lib/utils"

/**
 * The collection grid, in two registers.
 *
 *   "featured"  the home page. Editorial: staggered, generous, each doorway lit
 *               from within by its own world's accent, with a cast glow that
 *               strengthens on hover. Designed for THREE, not for thirty.
 *   "index"     /collections. A calm directory: uniform, denser, no stagger and
 *               no glow, so a catalogue of forty collections stays readable.
 *
 * Splitting them is the point. The reference storefront runs 38 collections
 * across four licensors; one flat grid of equal editorial tiles works at three
 * and is unusable at thirty-eight. Keeping both registers in one component is
 * what stops the two drifting apart.
 *
 * THE ARCH survives here and nowhere else on the site. A collection is a world
 * you step into, and that is worth exactly one gesture per page — stamped on
 * every product tile it was wallpaper; used once, it is a signature.
 *
 * The accent comes from lib/worlds as inline custom properties, so a new world
 * needs no new CSS and anything unmapped falls back to the house lavender.
 */
export function CollectionTiles({
  collections,
  countLabel,
  className,
  variant = "featured",
}: {
  collections: CollectionSummary[]
  /** Renders the count line. Formatting and plurals belong to the caller. */
  countLabel: (count: number) => string
  className?: string
  variant?: "featured" | "index"
}) {
  const total = collections.length
  const editorial = variant === "featured"

  return (
    <div
      className={cn(
        "grid",
        editorial
          ? "grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 md:gap-x-8"
          : "grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4",
        className,
      )}
    >
      {collections.map((info, i) => {
        // An odd count gives its last tile the full width on a phone, so a
        // 2-column grid never leaves a product-sized hole. Editorial register
        // only — a directory is allowed to end unevenly.
        const widePhone = editorial && i === total - 1 && total % 2 === 1

        return (
          <Link
            key={info.name}
            href={collectionHref(info.name)}
            style={accentVars(info.name)}
            className={cn(
              "group",
              widePhone && "col-span-2 md:col-span-1",
              // The stagger: every second tile drops, so the row reads as
              // composed rather than aligned.
              editorial && i % 2 === 1 && "md:mt-14",
            )}
          >
            <span className="relative block">
              {/* Painted first, the frame lifted above it — a negatively
                  stacked child would be hidden behind the opaque page ground. */}
              {editorial && (
                <span
                  aria-hidden
                  className="bloom-lavender pointer-events-none absolute -inset-3 blur-xl transition-opacity duration-500 group-hover:opacity-80 md:-inset-5 md:blur-2xl"
                />
              )}

              <ProductFrame
                src={info.image}
                alt={info.name}
                sizes={
                  editorial
                    ? widePhone
                      ? "(max-width: 767px) 92vw, 31vw"
                      : "(max-width: 767px) 46vw, 31vw"
                    : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 23vw"
                }
                shape="arch-door"
                mat={editorial ? "wide" : "none"}
                tint={
                  editorial
                    ? "bg-[linear-gradient(176deg,color-mix(in_oklab,var(--world-accent,var(--lavender))_78%,var(--card))_0%,color-mix(in_oklab,var(--world-accent,var(--lavender))_22%,var(--card))_58%,var(--card)_100%)]"
                    : undefined
                }
                edge={
                  editorial
                    ? "border-[color-mix(in_oklab,var(--world-accent-deep,var(--lavender-deep))_42%,var(--border))]"
                    : "border-border"
                }
                // A full-width tile takes a landscape crop so a portrait one
                // never swallows a phone screen.
                ratio={widePhone ? "aspect-[16/11] md:aspect-[4/5]" : "aspect-[4/5]"}
                className={cn(
                  "relative transition-transform duration-500 group-hover:-translate-y-1.5",
                  editorial &&
                    "shadow-[0_22px_48px_-26px_color-mix(in_oklab,var(--world-accent-deep,var(--lavender-deep))_70%,transparent)] group-hover:shadow-[0_30px_60px_-24px_color-mix(in_oklab,var(--world-accent-deep,var(--lavender-deep))_85%,transparent)]",
                )}
                mediaClassName="transition-transform duration-[800ms] group-hover:scale-[1.03]"
              />
            </span>

            <h3
              className={cn(
                "line-clamp-1 font-serif font-normal leading-tight transition-colors group-hover:text-gold-ink",
                editorial ? "mt-5 text-subhead" : "mt-4 text-lead",
              )}
            >
              {info.name}
            </h3>
            {/* The tick. Gold, cooling into lavender at its tail. */}
            <span className="tick mt-3 block h-px w-3 bg-accent" aria-hidden />
            <p className="mt-3 text-[0.5625rem] font-medium uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
              {countLabel(info.count)}
            </p>
          </Link>
        )
      })}
    </div>
  )
}
