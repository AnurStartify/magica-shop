import type { MessageKey } from "@/lib/i18n/dictionaries"
import { PREVIEW_WORLDS } from "./preview-catalogue"

/**
 * WORLDS — the editorial layer over collections.
 *
 * A collection is a database fact: the free-text `products.collection` column.
 * A WORLD is what we do with it — whether it leads the home page, what order it
 * sits in, what light it carries, and (once the client writes one) what story
 * it tells.
 *
 * Keeping the two apart is what stops the site breaking as the catalogue grows.
 * The reference storefront runs 38 collections across four licensors; a single
 * flat grid of equal tiles works at three and is unusable at thirty-eight. So
 * the home page shows FEATURED worlds with editorial treatment, and the full
 * index at /collections stays a calm directory.
 *
 * THE ACCENT
 *
 * Each world may carry its own light. Lavender is Premium Brand Trading's house
 * accent and the default for everything; the others exist so that when a
 * licensed world arrives it can feel like its own place without the site
 * turning into a different site.
 *
 * The rules on that accent are strict, and they are the reason this is safe:
 *
 *   · it appears ONLY as editorial atmosphere — the bloom behind a featured
 *     tile, and that tile's hover glow
 *   · never in chrome, never behind a product card, never on a button, never as
 *     type, never as a border at full strength
 *   · every value is desaturated. These are lights, not paints.
 *
 * Nothing here is invented client content. `storyKey` is null for every world
 * and the UI renders nothing in its place; when the client supplies a
 * collection description it becomes a dictionary key and the slot fills itself.
 */

export type WorldAccent = "lavender" | "sea" | "rose"

export type AccentValues = {
  /** The light value — blooms and washes. */
  light: string
  /** The mark value — hairlines and small shapes, where the light would vanish. */
  deep: string
}

/**
 * The controlled palette. Three is deliberate: enough to differentiate the
 * worlds a licensed catalogue will bring, few enough that the site cannot
 * become a rainbow. Adding a fourth should be a design decision, not a reflex.
 */
export const WORLD_ACCENTS: Record<WorldAccent, AccentValues> = {
  // House. Magic, and the default for anything unmapped.
  lavender: { light: "#b9a9d9", deep: "#8f7cb8" },
  // Cool and quiet.
  sea: { light: "#a3bfc2", deep: "#6b8b8f" },
  // Warm and dusty. Never pink — it is desaturated well past that.
  rose: { light: "#cfb2b6", deep: "#97717a" },
}

export const DEFAULT_ACCENT: WorldAccent = "lavender"

/**
 * THREE DOORWAYS AT THREE HEIGHTS — a street, not a corridor.
 *
 * The featured tiles used to differ only in their photograph, with a
 * `i % 2 === 1` stagger doing the composing. That is arithmetic pretending to
 * be design: it produces the same rhythm whatever the worlds are, and it breaks
 * the moment there are four of them.
 *
 * Each world now carries its own dome height, crop, drop and shadow direction,
 * as data. A row of arches at unequal heights is the most storybook thing
 * available that contains no character, no cartoon and no colour — an adult
 * reads it as composed asymmetry, and it costs nothing but a lookup.
 *
 * Every shadow falls left-ish or straight down, because the page's single lamp
 * is upper-left and so is the lamp in all six catalogue photographs.
 */
export type WorldFrame = "portal" | "distant" | "near"

export type FrameSpec = {
  /** --arch-dome for this tile. */
  dome: string
  ratio: string
  /** Vertical offset from md up. */
  drop: string
  /** Shadow offset/blur/spread, before the colour. */
  shadow: string
}

export const FRAMES: Record<WorldFrame, FrameSpec> = {
  portal: { dome: "32%", ratio: "aspect-[3/4]", drop: "md:mt-0", shadow: "-18px 26px 44px -28px" },
  distant: { dome: "20%", ratio: "aspect-square", drop: "md:mt-20", shadow: "0 12px 24px -16px" },
  near: { dome: "26%", ratio: "aspect-[4/5]", drop: "md:mt-8", shadow: "-8px 30px 56px -32px" },
}

export type World = {
  /** Must match `products.collection` exactly. */
  collection: string
  accent: WorldAccent
  /** Which doorway this world takes. See FRAMES. */
  frame: WorldFrame
  /** Leads the home page. Keep this list short — three is the design. */
  featured: boolean
  /** Merchandising order. Lower first. */
  position: number
  /**
   * CLIENT COPY SLOT. A dictionary key holding this world's story, or null.
   * Null renders nothing at all — no placeholder sentence is written on the
   * client's behalf. See app/(shop)/page.tsx.
   */
  storyKey: MessageKey | null
}

/**
 * Private. Import the functions below, so this can become a database table
 * later behind identical signatures.
 *
 * The three accents are now assigned rather than all-lavender, so the three
 * featured worlds read as three places. Lavender remains the house default and
 * anything unmapped falls back to it. The palette is closed at three
 * desaturated values, so the site cannot become a rainbow, and the accent still
 * only ever appears as editorial bloom, tint and hover glow — never in chrome,
 * behind a product card, on a button, or as type.
 */
const REAL_WORLDS: World[] = [
  { collection: "Heirlooms", accent: "lavender", frame: "portal", featured: true, position: 0, storyKey: null },
  { collection: "Collectibles", accent: "sea", frame: "distant", featured: true, position: 1, storyKey: null },
  { collection: "Wearables", accent: "rose", frame: "near", featured: true, position: 2, storyKey: null },
]

/**
 * The list every function below reads.
 *
 * A world is keyed by the collection NAME, and the preview content layer
 * renames all three collections to real EGAN ones — so with that layer on, every
 * lookup here would miss. Nothing would break, but everything would quietly
 * default: one frame for all three doorways instead of three at three heights,
 * the house lavender behind all of them instead of three lights, and no
 * merchandising order, which is most of what makes the collections section read
 * as composed rather than as a grid.
 *
 * So the preview layer supplies the same three worlds re-keyed to the real
 * names. This is a swap, not a merge: the placeholder names do not exist while
 * the overlay is on, so keeping them would only leave three dead entries.
 *
 * Empty — which is the default, and always production — this is REAL_WORLDS
 * unchanged.
 */
const WORLDS: World[] = PREVIEW_WORLDS.length > 0 ? PREVIEW_WORLDS : REAL_WORLDS

export function getWorld(collection: string): World | undefined {
  return WORLDS.find((w) => w.collection.toLowerCase() === collection.toLowerCase())
}

/** Worlds that lead the home page, in merchandising order. */
export function featuredWorlds(): World[] {
  return WORLDS.filter((w) => w.featured).sort((a, b) => a.position - b.position)
}

/**
 * The world that carries the hero.
 *
 * The home page's subject is a WORLD rather than the company, so the first
 * thing a visitor meets is somewhere to go rather than a description of a
 * business. Changing which one leads is a matter of reordering this list.
 */
export function heroWorld(): World | undefined {
  return featuredWorlds()[0]
}

/** The doorway spec for a collection, falling back to the middle one. */
export function frameFor(collection: string | undefined | null): FrameSpec {
  const world = collection ? getWorld(collection) : undefined
  return FRAMES[world?.frame ?? "near"]
}

/**
 * The HOUSE accent, ignoring whatever a world declares.
 *
 * The live storefront was signed off with every world on lavender, and it is
 * frozen. This lets a surface opt out of per-world colour so the approved
 * pages keep rendering exactly as approved while an editorial register uses the
 * differentiated accents.
 */
export function houseAccentVars(): React.CSSProperties {
  const { light, deep } = WORLD_ACCENTS[DEFAULT_ACCENT]
  return { "--world-accent": light, "--world-accent-deep": deep } as React.CSSProperties
}

export function accentFor(collection: string | undefined | null): AccentValues {
  const world = collection ? getWorld(collection) : undefined
  return WORLD_ACCENTS[world?.accent ?? DEFAULT_ACCENT]
}

/**
 * The accent as inline custom properties, for the one element that needs it.
 *
 * Delivered as a style object rather than a class so a world's light is data:
 * a new world needs no new CSS, and `--world-accent` falls back to the house
 * lavender anywhere it is not set.
 */
export function accentVars(collection: string | undefined | null): React.CSSProperties {
  const { light, deep } = accentFor(collection)
  return { "--world-accent": light, "--world-accent-deep": deep } as React.CSSProperties
}

/**
 * Sort key for the collection directory: featured worlds first in their own
 * order, then everything else alphabetically. Merchandising order is a design
 * decision — it should not be whatever order Postgres happens to return.
 */
export function worldOrder(collection: string): [number, number, string] {
  const world = getWorld(collection)
  if (!world) return [1, Number.MAX_SAFE_INTEGER, collection.toLowerCase()]
  return [world.featured ? 0 : 1, world.position, collection.toLowerCase()]
}
