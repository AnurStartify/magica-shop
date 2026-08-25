import { COMPANY } from "@/lib/brands"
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
 * PLACEMENT STAND-IN FOR THE PBT SEAL.
 *
 * This is NOT the client's logo and is not an attempt at one. The real mark
 * exists only as a raster screenshot at the moment, which will not hold at the
 * sizes it is used at here.
 *
 * What this IS is the reserved area: the exact diameter, the exact clear space
 * and the exact ground the mark will sit on, so the composition can be signed
 * off before the artwork arrives. It draws a hairline ring and the monogram in
 * the house serif and nothing else — no laurels, no ring type, no bevel — so it
 * reads as a wireframe element rather than as a redesign.
 *
 * When the vector arrives, drop it at `public/brand/pbt-seal.svg` and replace
 * the body of this component with an <Image>. Nothing around it has to move —
 * that is the whole point of reserving the area now.
 */
export function Seal({
  size = 96,
  tone = "light",
  className,
}: {
  /** Diameter in px. 88–96 on the brand band, 112–132 in the footer. */
  size?: number
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      data-seal
      style={{ width: size, height: size }}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full",
        tone === "dark"
          ? "bg-primary ring-1 ring-accent/55"
          : "ring-1 ring-[color-mix(in_oklab,var(--gold)_45%,transparent)]",
        className,
      )}
    >
      <span
        style={{ width: size * 0.78, height: size * 0.78, fontSize: size * 0.26 }}
        className={cn(
          "grid place-items-center rounded-full font-serif font-medium tracking-[0.14em]",
          tone === "dark"
            ? "text-accent ring-1 ring-accent/30"
            : "text-gold-ink ring-1 ring-[color-mix(in_oklab,var(--gold)_28%,transparent)]",
        )}
      >
        PBT
      </span>
    </span>
  )
}
