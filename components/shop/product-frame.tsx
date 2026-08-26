import Image from "next/image"

import { cn } from "@/lib/utils"
import { defaultFit, focalCrop, focalTransform } from "@/lib/product-art"

/**
 * An image override. Lets a surface substitute a different photograph — and,
 * critically, a different FIT — without this component knowing where it came
 * from. Undefined everywhere on the live site, so nothing there moves.
 */
export type FrameImage = {
  src: string
  fit?: "cover" | "contain"
  crop?: "product" | "room"
  /**
   * Where the photograph is anchored when the frame's shape differs from the
   * file's own. A CSS `object-position` value, e.g. "50% 42%".
   *
   * This is art direction as data, and it exists because one global crop rule
   * cannot serve photographs that were not shot to one plan: a square breakfast
   * table cropped to 4:5 should lose sky rather than the plate, and a 2:1
   * interior cropped to 7:5 should keep the cups rather than the middle. Absent
   * — everywhere on the live site — the frame centres, exactly as before.
   */
  position?: string
}


/**
 * The one place the shop decides how a product sits inside its frame.
 *
 * Every product, collection and hero picture in the storefront renders through
 * here, so the geometry cannot drift between the grid, the gallery, the bag and
 * checkout — which is how the arch ended up meaning three slightly different
 * things in three different places. It is also the single lever for the day the
 * client's real photography arrives: one prop here re-frames the whole shop.
 *
 * The rule:
 *
 *   frame   square on a phone. The catalogue renders are 1024x1024, so any
 *           taller frame spends the difference on a band of empty tint the
 *           picture can never reach.
 *   mat     a hairline of the collection tint, and nothing more. It is the
 *           frame's edge, not a margin the picture floats inside.
 *   clip    the picture carries the same arch as the frame, so the two read as
 *           one shape rather than a square parked inside an arch.
 *   fit     see below.
 *
 * FIT is now explicit, because it is the decision that will have to change when
 * the client supplies real files and it must not be re-litigated at six call
 * sites:
 *
 *   "cover"    the photograph fills the arch edge to edge, framed by the
 *              measured focal crop in lib/product-art. Correct for the styled
 *              lifestyle photography the catalogue holds today, and for any
 *              editorial slot.
 *   "contain"  the whole photograph is shown, inset on the tint. Correct for
 *              cut-out packshots on white or transparency — the likely shape of
 *              licensed giftware photography — where cropping would decapitate
 *              the product.
 *
 * The focal crop is applied ONLY under "cover". Previously `md:object-contain`
 * was layered on top of a transform that assumed cover, so desktop products
 * were neither: a clipped crop pretending to be a contained packshot, with the
 * md padding values reading as tuned when they were never applied.
 */
export function ProductFrame({
  src,
  alt,
  sizes,
  priority = false,
  shape = "plain",
  mat = "thin",
  fit,
  crop = "product",
  position,
  ratio,
  tint,
  edge,
  className,
  mdFrame,
  imageClassName,
  mediaClassName,
  children,
}: {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  /**
   * Frame geometry.
   *
   * `plain` is the default and the answer almost everywhere: a hairline-edged
   * rectangle that leaves the photograph alone. `arch-door` is the shallow
   * doorway, reserved for collection tiles — a collection is a world you step
   * into, and that is worth exactly one gesture per page. Stamped on every
   * product tile the arch was wallpaper; used once, it is a signature.
   */
  shape?: "arch-door" | "plain"
  /** Width of the tint mat around the picture. */
  mat?: "none" | "thin" | "wide"
  /** How the photograph meets the frame. See the note above. */
  fit?: "cover" | "contain"
  /**
   * `object-position` for this photograph, e.g. "50% 42%". See `FrameImage`.
   * Undefined centres, which is what every existing call site does.
   */
  position?: string
  /**
   * Which crop table applies.
   *
   *   "product"  the measured focal crop fills the frame with the subject.
   *              Correct for a grid tile, and the default — nothing existing moves.
   *   "room"     the photograph is left alone, so the surface the object stands
   *              on, its own photographed cast shadow, the horizon and the air
   *              above it all survive.
   *
   * The catalogue images are not packshots: they are objects in real rooms. The
   * focal crop exists to rescue a subject that sits small inside its canvas, and
   * zooming 1.06–1.40 to do that deletes the room — which is exactly what makes
   * an editorial slot read as a plate rather than as a place. `crop="room"` is
   * also the correct setting for the client's incoming lifestyle photography,
   * with no further change here.
   */
  crop?: "product" | "room"
  /**
   * One crop at every breakpoint, e.g. "aspect-[4/5]" or
   * "aspect-[4/5] md:aspect-square".
   *
   * Prefer this to `mdFrame`. `mdFrame` sets the aspect on the OUTER frame but
   * leaves the inner picture box square below md, which is fine when the frame
   * is square there and wrong the moment it is not — the difference shows as a
   * band of empty ground under the photograph. `ratio` drives both boxes, so
   * the frame and the picture cannot disagree at any width.
   */
  ratio?: string
  tint?: string
  edge?: string
  className?: string
  /**
   * Desktop composition, e.g. "md:aspect-[4/5] md:p-0". Supplying it also makes
   * the picture fill the outer frame from md up instead of staying square.
   */
  mdFrame?: string
  /** Extra classes on the picture itself. */
  imageClassName?: string
  /**
   * Extra classes on the clipping box. Interaction transforms belong here, not
   * on the picture: the picture's own transform is the focal crop, and a second
   * one on the same element would replace it rather than compose with it.
   */
  mediaClassName?: string
  /** Badges and overlays, positioned against the frame. */
  children?: React.ReactNode
}) {
  const matClass = mat === "none" ? "" : mat === "wide" ? "p-2" : "p-1.5"
  // An explicit `fit` always wins. Where the caller has no opinion the image
  // itself decides — a cut-out on white must be contained, everything else
  // fills. See `defaultFit` in lib/product-art. Falls through to "cover", which
  // is what this prop defaulted to before, so nothing existing moves.
  const resolvedFit = fit ?? defaultFit(src) ?? "cover"
  const transform =
    resolvedFit === "cover" && crop === "product" ? focalTransform(focalCrop(src)) : undefined

  return (
    <div
      // An inert handle so a surface can style the frame on hover without this
      // component knowing anything about it.
      data-frame
      className={cn(
        "relative overflow-hidden transition-colors duration-500",
        shape,
        matClass,
        tint,
        edge && `border ${edge}`,
        ratio,
        mdFrame,
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          // With an explicit ratio the outer frame owns the shape and the
          // picture simply fills it; without one the picture is square and the
          // frame follows it (the original phone-first behaviour).
          ratio ? "absolute inset-0" : "aspect-square",
          shape,
          // The mat is a few pixels wide, so the inner box's bottom corners
          // must not repeat the outer's full radius — the two curves would
          // otherwise diverge and the mat would pool in the corners.
          mat !== "none" && "rounded-b-[6px]",
          mdFrame && "md:absolute md:inset-0 md:aspect-auto",
          mediaClassName,
        )}
      >
        <Image
          src={src || "/placeholder.svg"}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          style={{
            ...(transform ? { transform, transformOrigin: "center" } : null),
            // Art direction per photograph. Set as a style rather than a class
            // so it can be a plain value in the image table rather than a
            // Tailwind class that has to survive the safelist.
            ...(position ? { objectPosition: position } : null),
          }}
          className={cn(
            resolvedFit === "contain" ? "object-contain p-[8%]" : "object-cover",
            // The default anchor. An explicit `position` overrides it inline.
            !position && "object-center",
            imageClassName,
          )}
        />
      </div>
      {children}
    </div>
  )
}
