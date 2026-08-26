import { cn } from "@/lib/utils"

/**
 * A night sky, for dark surfaces only.
 *
 * The brief asks for "Disney at night / castle lights / twilight / wonder" and explicitly
 * rules out glitter. The whole difference between those two is restraint, so every number
 * here is deliberate:
 *
 *   count      22 points across a full-width band. Few enough that the eye reads
 *              "a clear night" rather than "a texture". A starfield you can count is
 *              jewellery; one you cannot is glitter.
 *   size       1–2.5px. Below the size at which a dot reads as a shape.
 *   opacity    0.14–0.5. Most of the field sits under 0.3, so it is felt at the edge of
 *              vision and never competes with the merchandise.
 *   colour     lavender, not gold or white. Gold stars read Christmas; white reads sci-fi;
 *              lavender ties the sky to the house accent.
 *   motion     a very slow opacity breath on a THIRD of the points, 9–14s, staggered.
 *              Nothing twinkles fast, nothing moves position, and the whole thing is
 *              still under prefers-reduced-motion.
 *
 * COORDINATES ARE HARD-CODED, not random. `Math.random()` in a server component produces
 * different values on the server and the client, so React would throw a hydration mismatch
 * on every render — and a "random" field that reshuffles on navigation reads as noise
 * anyway. These positions were placed to avoid clustering and to leave the centre-right
 * quieter, where product photography usually sits.
 */
type Star = { x: number; y: number; s: number; o: number; breathe?: boolean; delay?: number }

const STARS: Star[] = [
  { x: 4, y: 18, s: 1.5, o: 0.34, breathe: true, delay: 0 },
  { x: 9, y: 61, s: 1, o: 0.2 },
  { x: 13, y: 8, s: 2, o: 0.44, breathe: true, delay: 2.5 },
  { x: 16, y: 82, s: 1, o: 0.16 },
  { x: 21, y: 34, s: 1.5, o: 0.28 },
  { x: 25, y: 71, s: 2.5, o: 0.5, breathe: true, delay: 5 },
  { x: 30, y: 14, s: 1, o: 0.22 },
  { x: 34, y: 90, s: 1.5, o: 0.26 },
  { x: 38, y: 47, s: 1, o: 0.18 },
  { x: 43, y: 24, s: 2, o: 0.4, breathe: true, delay: 1.2 },
  { x: 47, y: 77, s: 1, o: 0.2 },
  { x: 52, y: 6, s: 1.5, o: 0.3 },
  { x: 57, y: 58, s: 1, o: 0.15 },
  { x: 62, y: 30, s: 2, o: 0.36, breathe: true, delay: 3.8 },
  { x: 67, y: 86, s: 1, o: 0.18 },
  { x: 72, y: 12, s: 1.5, o: 0.28 },
  { x: 78, y: 66, s: 1, o: 0.14 },
  { x: 83, y: 40, s: 2, o: 0.38, breathe: true, delay: 6.4 },
  { x: 87, y: 92, s: 1, o: 0.2 },
  { x: 91, y: 22, s: 1.5, o: 0.3 },
  { x: 95, y: 54, s: 1, o: 0.17 },
  { x: 97, y: 78, s: 2, o: 0.32, breathe: true, delay: 7.9 },
]

export function Starfield({
  className,
  density = "full",
}: {
  className?: string
  /**
   * `half` drops every other point — for narrower or shorter bands where the full
   * field would crowd. `quarter` keeps one in four.
   *
   * A field you can count is jewellery; one you cannot is glitter. Twenty-two
   * points was already restrained and eleven was quieter still, but the brief is
   * explicit that the site must not be overloaded with stars, and a sky is the
   * one element on the page that cannot be defended as functional. Six points
   * across a full-width band is under the threshold where the eye reads a
   * pattern at all: it registers that the dark has depth, and finds nothing to
   * point at. That is the whole intention.
   */
  density?: "full" | "half" | "quarter"
}) {
  const step = density === "quarter" ? 4 : density === "half" ? 2 : 1
  const stars = step === 1 ? STARS : STARS.filter((_, i) => i % step === 0)

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {stars.map((star) => (
        <span
          key={`${star.x}-${star.y}`}
          className={cn(
            "absolute rounded-full bg-[color:var(--lavender)]",
            star.breathe && "star-breathe",
          )}
          // --star-o carries the resting opacity into the keyframe, so a breathing
          // star swells around its OWN value rather than a shared one — which is
          // what keeps the field from pulsing in unison.
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.s,
              height: star.s,
              opacity: star.o,
              "--star-o": star.o,
              animationDelay: star.delay ? `${star.delay}s` : undefined,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
