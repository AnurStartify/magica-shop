import Link from "next/link"

import { ProductFrame, type FrameImage } from "./product-frame"
import { collectionHref } from "@/lib/brands"
import { accentVars, frameFor, houseAccentVars } from "@/lib/worlds"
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
  imageFor,
  showCount = true,
}: {
  collections: CollectionSummary[]
  /** Renders the count line. Formatting and plurals belong to the caller. */
  countLabel: (count: number) => string
  className?: string
  variant?: "featured" | "index" | "worlds"
  /** Substitute photograph per collection. Undefined on the live site. */
  imageFor?: (collection: string) => FrameImage | undefined
  /**
   * Show the piece count beneath each name. On by default.
   *
   * This is a PAGE decision, not a style one, which is why it is a prop rather
   * than something inferred from `variant`. Both the home page and the
   * directory render the editorial "worlds" register today, so gating the
   * count on the register silently stripped it from /collections as well —
   * where a count is navigation and belongs. The home page turns it off; every
   * other surface keeps it.
   */
  showCount?: boolean
}) {
  const total = collections.length
  // "worlds" is the editorial register with per-world doorways; "featured" is
  // the approved, frozen treatment on the live home page. Both are decorated;
  // "index" is the calm directory.
  const worlds = variant === "worlds"
  const editorial = variant === "featured" || worlds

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
        // Each world takes its own doorway: its own dome height, crop, drop and
        // shadow direction. A row of arches at unequal heights is a street
        // rather than a corridor — and it replaces the i % 2 stagger, which was
        // arithmetic pretending to be composition.
        const f = frameFor(info.name)
        const img = imageFor?.(info.name)

        return (
          <Link
            key={info.name}
            href={collectionHref(info.name)}
            // The live home page was approved with every world on lavender, so
            // the "featured" register keeps the house accent. Only the editorial
            // "worlds" register uses each world's own light.
            style={
              worlds
                ? ({
                    ...accentVars(info.name),
                    "--arch-dome": f.dome,
                    // Set here rather than on the frame: custom properties
                    // cascade, so the frame reads it through one static class.
                    "--tile-shadow": `${f.shadow} color-mix(in oklab, var(--world-accent-deep, var(--lavender-deep)) 70%, transparent)`,
                  } as React.CSSProperties)
                : houseAccentVars()
            }
            className={cn(
              "group",
              widePhone && "col-span-2 md:col-span-1",
              // The stagger, in the approved register only — f.drop replaces it
              // in "worlds" and the two would compound.
              variant === "featured" && i % 2 === 1 && "md:mt-14",
              worlds && f.drop,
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
                src={img?.src ?? info.image}
                alt={info.name}
                fit={img?.fit ?? "cover"}
                crop={img?.crop ?? "product"}
                position={img?.position}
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
                  worlds
                    ? // A light at the CROWN of the arch over a much weaker wash.
                      // The old flat 78% top stop was paint — the site's own rule
                      // is that no accent fills above about 20% — and a wash reads
                      // as a coloured card. A light at the crown reads as an
                      // opening with something behind it.
                      "bg-[radial-gradient(70%_44%_at_50%_8%,color-mix(in_oklab,var(--world-accent,var(--lavender))_38%,transparent)_0%,transparent_70%),linear-gradient(176deg,color-mix(in_oklab,var(--world-accent,var(--lavender))_58%,var(--card))_0%,color-mix(in_oklab,var(--world-accent,var(--lavender))_18%,var(--card))_58%,var(--card)_100%)]"
                    : editorial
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
                ratio={
                  widePhone
                    ? `aspect-[16/11] md:${worlds ? f.ratio : "aspect-[4/5]"}`
                    : worlds
                      ? f.ratio
                      : "aspect-[4/5]"
                }
                className={cn(
                  "relative transition-transform duration-500 group-hover:-translate-y-1.5",
                  // Per-world shadow DIRECTION — the cheapest "this is somewhere
                  // else" signal available, and it needs no photography. All of
                  // them fall left-ish or straight down, because the page's one
                  // lamp is upper-left.
                  worlds && "shadow-[var(--tile-shadow)]",
                  variant === "featured" &&
                    "shadow-[0_22px_48px_-26px_color-mix(in_oklab,var(--world-accent-deep,var(--lavender-deep))_70%,transparent)] group-hover:shadow-[0_30px_60px_-24px_color-mix(in_oklab,var(--world-accent-deep,var(--lavender-deep))_85%,transparent)]",
                )}
                mediaClassName="transition-transform duration-[800ms] group-hover:scale-[1.03]"
              />
            </span>

            {/* THE NAME IS THE WORLD, not a caption under a picture.

                In the editorial register these three words — "Winnie the Pooh",
                "Sette nani", "Notting Hill" — are the entire children's signal
                in the type layer. They were set at 17-26px: smaller than the
                hero's body copy, and the smallest headings on the page. An arch
                with a small label beneath it is a product tile with a rounded
                top; an arch with a NAME beneath it is a door into somewhere.

                Each tier moves up one step and closer to its own arch, so the
                two read as one object rather than a picture and its caption.
                The sizes still differ per doorway — that variation is the
                composition — they are simply all larger now.

                The clamp goes from one line to two in this register only. At
                33px a long world name needs the second line, and truncating the
                name of a place is worse than an uneven baseline. The directory
                keeps its single line, where uniform rows matter more. */}
            <h3
              className={cn(
                "text-balance font-serif font-normal leading-tight transition-colors group-hover:text-gold-ink",
                !editorial && "line-clamp-1 mt-4 text-lead",
                variant === "featured" && "line-clamp-1 mt-5 text-subhead",
                // The uplift is from md up. A phone tile is 158px wide, so
                // the larger sizes would break every name onto three lines;
                // mobile keeps the measure it already had.
                worlds &&
                  "line-clamp-2 " +
                    (f.dome === "32%"
                      ? "mt-5 text-h3 md:text-h2"
                      : f.dome === "20%"
                        ? "mt-3.5 text-lead md:text-subhead"
                        : "mt-4 text-subhead md:text-h3"),
              )}
            >
              {info.name}
            </h3>
            {/* The tick — lavender, cooling to transparent at its tail. The
                `bg-accent` it used to carry was dead: `.tick` is unlayered CSS,
                so its `background` shorthand beat the utility and reset the
                colour anyway. A stale gold class, now gone. */}
            <span className="tick mt-3 block h-px w-3" aria-hidden />
            {/* NO PIECE COUNT IN THE EDITORIAL REGISTER.

                "2 pieces" directly beneath a world's name is the most
                deflating line available to a premium children's brand: it
                answers "how big is this world?" with a bin size. This codebase
                already made that argument once — the hero's count was moved out
                from under the world's name for exactly this reason — and the
                editorial doorways were still doing it.

                The directory keeps it, because there a count is navigation
                rather than atmosphere. Editorial surfaces sell the world; a
                directory sells the facts. */}
            {showCount && (
              <p className="mt-3 text-[0.5625rem] font-medium uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
                {countLabel(info.count)}
              </p>
            )}
          </Link>
        )
      })}
    </div>
  )
}
