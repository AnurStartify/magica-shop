import { COMPANY } from "@/lib/brands"
import { PbtSeal } from "./pbt-seal"
import { cn } from "@/lib/utils"

/**
 * The company lockup — Premium Brand Trading.
 *
 * Typographic, and deliberately so. The company's identity is a medallion: a
 * black disc inside a metallic gold ring, with the name arced around the top
 * and the web address around the foot. At the ~28px a header row allows, all of
 * that turns to mud. So the identity is split the way a medallion identity
 * normally is on the web — the header carries a wordmark for wayfinding, and
 * the footer carries the full seal, once, large enough to be read as drawn.
 *
 * Set in wide-tracked capitals because that is the seal's own typography,
 * unrolled. Repeating the mark's voice across the interface is what stops the
 * medallion reading as a sticker placed on a website.
 *
 * It is also the COMPANY, never a brand. Whatever sits in this slot owns
 * everything beneath it, so a brand here would structurally assert that the
 * company is that brand — the one thing the architecture has to avoid.
 */
export function Wordmark({
  className,
  stack = true,
}: {
  className?: string
  /** Two-line lockup below sm. Off for footers and wide rows. */
  stack?: boolean
}) {
  return (
    <span
      className={cn(
        "font-sans font-semibold uppercase leading-[1.25] tracking-[0.2em] md:tracking-[0.24em]",
        className,
      )}
    >
      {stack ? (
        <>
          <span className="block sm:inline">Premium Brand</span>{" "}
          <span className="block sm:inline">Trading</span>
        </>
      ) : (
        COMPANY.name
      )}
    </span>
  )
}

/**
 * The company seal.
 *
 * This is now the CLIENT'S OWN MARK — components/shop/pbt-seal.tsx renders the
 * traced vector, not the wireframe ring that stood here while the artwork was a
 * screenshot. The signature is unchanged on purpose: the reserved area, the
 * diameters and the clear space were signed off around the stand-in, so the
 * real mark drops into exactly the space that was held for it and nothing in
 * the footer or the brand band has to move.
 *
 * The `tone` prop names THE GROUND, not the ink:
 *   "light"  an ivory ground   -> the metallic gold cut
 *   "dark"   plum or obsidian  -> the champagne cut, with the seal's dark work
 *                                painted in the surface colour so the mark is
 *                                cut out of the panel instead of dropped on it
 *
 * The cut is chosen by size rather than by the caller, because the decision is
 * a property of the artwork and not of the layout: the ring type is set at ~4%
 * of the diameter and stops resolving below about 56px. Above that the seal is
 * shown as drawn; below it, the small-size cut.
 */
export function Seal({
  size = 96,
  mdSize,
  tone = "light",
  className,
}: {
  /** Diameter in px below md. 88 on the brand band, 112 in the footer. */
  size?: number
  /** Diameter from md up. One element, sized in CSS — see the note in PbtSeal. */
  mdSize?: number
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <PbtSeal
      size={size}
      mdSize={mdSize}
      tone={tone}
      detail={size < 56 ? "compact" : "full"}
      className={className}
    />
  )
}
