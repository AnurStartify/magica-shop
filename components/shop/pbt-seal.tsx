import { SEAL, SEAL_MONOGRAM_PATH, SEAL_TYPE_PATH } from "@/lib/pbt-seal-art"
import { cn } from "@/lib/utils"

/**
 * THE PBT SEAL, as a component.
 *
 * One mark, four cuts. The artwork itself never changes — `lib/pbt-seal-art.ts`
 * holds the client's own traced curves — so every cut below is the same logo
 * with a different ink, never a different logo.
 *
 *   tone="light"   metallic gold, for the ivory ground
 *   tone="dark"    champagne, for plum and obsidian
 *   tone="mono"    a single-colour cut in currentColor, for anywhere the metal
 *                  would be noise: small UI, print, a monochrome context
 *
 *   detail="full"      the seal as drawn — ring type, laurels, web address
 *   detail="compact"   ring and monogram only, monogram enlarged to fill the
 *                      space the type gave up
 *
 * WHY A COMPACT CUT EXISTS. The ring type is set at roughly 4% of the seal's
 * diameter. At the 26px a header row allows, that is a third of a pixel: it
 * does not turn into small type, it turns into a grey smear that makes the mark
 * look cheap. Every medallion identity on the web solves this the same way, by
 * cutting a small-size version that keeps the circle and the monogram and drops
 * what cannot survive. The threshold here is ~56px; below it, use compact.
 *
 * The gradients are deliberately NOT the screenshot's colours. That file is a
 * brassy yellow (#f2b936) which would sit outside the approved palette and read
 * as gold plastic next to it. These run through the house gold (#c9a227) and
 * gold-ink (#8a6a1f) instead, so the mark is metallic within the system it has
 * to live in rather than metallic against it.
 */

type Tone = "light" | "dark" | "mono"
type Detail = "full" | "compact"

/*
 * Gradient ids are shared and stable across instances. Two seals on one page
 * therefore emit identical <defs>, and every url(#…) resolves to the first —
 * which is fine, because they ARE identical.
 *
 * What is NOT fine, and cost an afternoon: a paint server inside a
 * `display: none` subtree does not resolve in Chromium. Rendering the mark
 * twice for two breakpoints — one hidden by `md:hidden`, one by `hidden md:*` —
 * put the document's first copy of these gradients inside a hidden <svg>, and
 * every seal on the page silently lost its metal: black disc, no ring, no
 * monogram. Hence `Seal` renders ONE element and sizes it in CSS. Never
 * reintroduce a hidden responsive twin of this component.
 */
const ID = {
  light: { band: "pbt-g-band", mono: "pbt-g-mono" },
  dark: { band: "pbt-c-band", mono: "pbt-c-mono" },
  mono: { band: "", mono: "" },
} as const

function Defs({ tone }: { tone: Tone }) {
  if (tone === "mono") return null
  if (tone === "dark")
    return (
      <defs>
        {/* Champagne, lit from the upper left like everything else in the house. */}
        <linearGradient id={ID.dark.band} x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#fdf9f1" />
          <stop offset="28%" stopColor="#ede4d4" />
          <stop offset="56%" stopColor="#cdbfa7" />
          <stop offset="80%" stopColor="#e7dcc8" />
          <stop offset="100%" stopColor="#f8f2e6" />
        </linearGradient>
        <linearGradient id={ID.dark.mono} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fdf9f1" />
          <stop offset="42%" stopColor="#e4d9c4" />
          <stop offset="72%" stopColor="#cdbfa7" />
          <stop offset="100%" stopColor="#f4eee0" />
        </linearGradient>
      </defs>
    )
  return (
    <defs>
      {/* Gold, run through the house tokens rather than the screenshot's brass. */}
      <linearGradient id={ID.light.band} x1="14%" y1="0%" x2="86%" y2="100%">
        <stop offset="0%" stopColor="#f2e5be" />
        <stop offset="16%" stopColor="#d9b755" />
        <stop offset="34%" stopColor="#c9a227" />
        <stop offset="54%" stopColor="#9d7a20" />
        <stop offset="68%" stopColor="#8a6a1f" />
        <stop offset="84%" stopColor="#c09b2c" />
        <stop offset="100%" stopColor="#eadaa8" />
      </linearGradient>
      <linearGradient id={ID.light.mono} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#eadaa8" />
        <stop offset="30%" stopColor="#cda72c" />
        <stop offset="58%" stopColor="#a9831f" />
        <stop offset="82%" stopColor="#c9a227" />
        <stop offset="100%" stopColor="#e7d5a0" />
      </linearGradient>
    </defs>
  )
}

/**
 * A hairline at the outer edge, for the gold cut only.
 *
 * The metal gradient opens on a highlight (#f2e5be) that is LIGHTER than the
 * ivory ground (#faf7f2) is dark — so on ivory the seal loses its top-left edge
 * and stops reading as an object. Four units of gold-ink at 38% gives it back
 * without darkening the mark. On plum and obsidian the champagne cut has all
 * the separation it needs, so nothing is drawn.
 */
function Edge({ tone }: { tone: Tone }) {
  if (tone !== "light") return null
  return (
    <circle
      cx={SEAL.centre}
      cy={SEAL.centre}
      r={SEAL.outer - 2}
      fill="none"
      stroke="#8a6a1f"
      strokeOpacity={0.38}
      strokeWidth={4}
    />
  )
}

export function PbtSeal({
  size = 96,
  mdSize,
  tone = "light",
  detail = "full",
  title,
  className,
}: {
  /** Diameter in px. Below ~56 the full cut stops resolving — use compact. */
  size?: number
  /** Diameter from the md breakpoint up. Sized in CSS, not by a second element. */
  mdSize?: number
  tone?: Tone
  detail?: Detail
  /** Give it a title only where the mark is the sole carrier of the name. */
  title?: string
  className?: string
}) {
  const C = SEAL.centre
  const metal = tone === "mono" ? "currentColor" : `url(#${ID[tone].band})`
  const metalMono = tone === "mono" ? "currentColor" : `url(#${ID[tone].mono})`
  /**
   * The dark parts. On a dark ground they are painted in the surface colour
   * itself, so the seal reads as CUT OUT of the panel rather than as a black
   * coin dropped on top of it — which is what stops the mark going muddy where
   * plum meets obsidian. `--surface-dark` is obsidian on the live site and plum
   * under `.midnight`, so this follows the page without being told.
   */
  const dark = tone === "dark" ? "var(--surface-dark, #101014)" : "#101014"

  // Compact drops the type band and spends it on the monogram instead.
  const compactDisc = SEAL.outer - 56
  // 1.26, not 1.36: at the larger scale the T reaches roughly 88% of the
  // inner radius and the mark reads as pressed against its own ring. This keeps
  // the monogram dominant while leaving the circle a rim to be a circle with.
  const monoScale = detail === "compact" ? 1.26 : 1
  const mono = SEAL.monogram
  const mx = C - (mono.x + mono.w / 2) * monoScale
  const my = C - (mono.y + mono.h / 2) * monoScale

  return (
    <svg
      viewBox={`0 0 ${SEAL.box} ${SEAL.box}`}
      width={size}
      height={size}
      style={
        mdSize
          ? ({ "--seal": `${size}px`, "--seal-md": `${mdSize}px` } as React.CSSProperties)
          : undefined
      }
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      data-seal={mdSize ? "" : undefined}
      className={cn("shrink-0", className)}
    >
      <Defs tone={tone} />

      {/* THE MONO CUT is drawn as line work, not as fills. A single-colour seal
          that fills its disc is a blot; drawn as rings and knockouts it stays a
          seal at any size and on any ground, which is the whole point of having
          a one-colour cut at all. */}
      {tone === "mono" ? (
        <>
          <circle
            cx={C}
            cy={C}
            r={(SEAL.outer + SEAL.rimLine) / 2}
            fill="none"
            stroke="currentColor"
            strokeWidth={SEAL.outer - SEAL.rimLine}
          />
          {detail === "full" && (
            <>
              <circle
                cx={C}
                cy={C}
                r={SEAL.disc}
                fill="none"
                stroke="currentColor"
                strokeWidth={SEAL.bevelWidth}
              />
              <path d={SEAL_TYPE_PATH} fill="currentColor" fillRule="evenodd" />
            </>
          )}
        </>
      ) : detail === "full" ? (
        <>
          {/* The whole seal is metal; the dark work is painted back on top,
              which is how the original is built and why the monogram is a
              knockout rather than a shape sitting on a disc. */}
          <circle cx={C} cy={C} r={SEAL.outer} fill={metal} />
          <circle
            cx={C}
            cy={C}
            r={SEAL.rimLine}
            fill="none"
            stroke={dark}
            strokeWidth={SEAL.rimLineWidth}
          />
          <circle cx={C} cy={C} r={SEAL.disc} fill={dark} />
          <circle
            cx={C}
            cy={C}
            r={SEAL.bevel}
            fill="none"
            stroke={metal}
            strokeWidth={SEAL.bevelWidth}
          />
          <path d={SEAL_TYPE_PATH} fill={dark} fillRule="evenodd" />
          <Edge tone={tone} />
        </>
      ) : (
        <>
          <circle cx={C} cy={C} r={SEAL.outer} fill={metal} />
          <circle cx={C} cy={C} r={compactDisc} fill={dark} />
          <Edge tone={tone} />
        </>
      )}

      <g transform={`translate(${mx.toFixed(1)} ${my.toFixed(1)}) scale(${monoScale})`}>
        <path d={SEAL_MONOGRAM_PATH} fill={metalMono} fillRule="evenodd" />
      </g>
    </svg>
  )
}
