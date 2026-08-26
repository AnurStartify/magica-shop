import {
  COLLECTION_COMPS,
  EDITORIAL_COMPS,
  IN_CONTEXT_COMPS,
  PRODUCT_COMPS,
} from "./preview-imagery"

/**
 * STOREFRONT IMAGERY — one resolver, three layers.
 * ============================================================================
 *
 * Every picture on the home page is resolved here, and every one of them
 * resolves in the same order:
 *
 *   1. APPROVED   the client's own photography. Committed, permanent, always
 *                 on. Empty today — see below.
 *   2. COMPS      the borrowed EGAN reference images. Gitignored, off unless a
 *                 developer sets PREVIEW_IMAGERY=true locally.
 *   3. CATALOGUE  the product row's own `imageUrl`. Committed, always present.
 *
 * WHY THIS FILE EXISTS AT ALL, given that a resolver already lived in
 * lib/preview-imagery.ts.
 *
 * It had one layer too few, and the missing one was the client's. There was no
 * slot for an approved asset anywhere in the system: the only table a real
 * photograph could be written into was `EDITORIAL_IMAGES`, which sits inside a
 * file headed "THESE ARE NOT OUR ASSETS, THEY MUST NOT REACH PRODUCTION" and is
 * switched off wholesale by `PREVIEW_IMAGERY`. So the day the client sends one
 * lifestyle photograph, the only available move is to put it in the borrowed-
 * comps file and turn the comps switch on in production — which is precisely
 * the mistake the switch was built to prevent. A trap that can only be sprung
 * by doing the obvious thing is a design defect, not a documentation problem.
 *
 * Splitting the two also makes the temporary layer genuinely deletable. When
 * the client's photography lands: fill the tables below, delete
 * `lib/preview-imagery.ts` and `public/egan-preview/`, and remove the import at
 * the top of this file. Nothing else in the codebase changes — no call site, no
 * component, no layout.
 *
 * The layer order is APPROVED FIRST on purpose. An approved asset outranks a
 * comp even during a local review: once a real photograph exists for a slot,
 * showing a borrowed stand-in beside it would make the review a comparison of
 * the wrong two things.
 */

/**
 * A photograph and how it should sit in its frame. Structurally identical to
 * `FrameImage` in components/shop/product-frame.tsx, which is what consumes it;
 * declared here so `lib/` does not have to import a type out of a component.
 */
export type SiteImage = {
  /** Cut-outs must be contained; lifestyle scenes fill. */
  fit?: "cover" | "contain"
  /** "room" keeps the environment; "product" applies the focal crop. */
  crop?: "product" | "room"
  /**
   * `object-position` for this photograph, e.g. "50% 42%". Art direction as
   * data: it travels with the image rather than with the slot, so the same
   * photograph is framed the same way wherever it appears.
   */
  position?: string
  src: string
}

/** The four slots that carry a picture rather than a product. */
export type EditorialSlot = "hero" | "focus" | "scene" | "atmosphere"

/* ========================================================================== */
/*  LAYER 1 — THE CLIENT'S OWN, APPROVED ASSETS                               */
/* ========================================================================== */

/**
 * EMPTY ON PURPOSE, AND BLOCKED ON THE CLIENT.
 *
 * These four tables are the landing site for the approved photography listed as
 * outstanding in the brief. Nothing is invented into them and no stand-in is
 * written here — an empty slot is a visible question for the client, whereas a
 * plausible placeholder is a question nobody ever asks again.
 *
 * To fill one: drop the file into `public/` (committed, unlike the comps), add
 * a row, done. The page needs no change, because the page never referenced a
 * path in the first place.
 *
 *   APPROVED_EDITORIAL.hero        the hero photograph
 *   APPROVED_EDITORIAL.focus       the collection-in-focus lead
 *   APPROVED_EDITORIAL.scene       the editorial card on the Selected shelf
 *   APPROVED_EDITORIAL.atmosphere  the full-bleed room, low on the page
 *
 * `atmosphere` is the one slot with NO catalogue fallback, and that is
 * deliberate rather than an oversight: it is a photograph of a room and the
 * catalogue holds no rooms. Its section on the home page is gated on this
 * resolving to something, so until an approved lifestyle image exists the band
 * removes itself rather than rendering an empty full-bleed 21:9 frame. That is
 * the correct behaviour and it should not be "fixed" by pointing the slot at a
 * product render.
 */
export const APPROVED_EDITORIAL: Partial<Record<EditorialSlot, SiteImage>> = {}

/** Collection doorways, keyed by lower-cased collection name. */
export const APPROVED_COLLECTIONS: Record<string, SiteImage> = {}

/** Product photography, keyed by product slug. Overrides the catalogue render. */
export const APPROVED_PRODUCTS: Record<string, SiteImage> = {}

/**
 * IN-CONTEXT shots, keyed by product slug, for the dark brand band only.
 *
 * A finding from the comp exercise worth keeping: the BAND needs lifestyle
 * frames and the GRID needs cut-outs. A cut-out packshot on white reads on a
 * plum ground as a white sticker; a piece photographed on a real surface has a
 * ground to stand on and a foot that can sink into the night. One catalogue,
 * two registers — so this table is separate from APPROVED_PRODUCTS rather than
 * folded into it.
 */
export const APPROVED_IN_CONTEXT: Record<string, SiteImage> = {}

/* ========================================================================== */
/*  THE RESOLVERS                                                             */
/* ========================================================================== */

/**
 * An editorial slot, resolved against a real catalogue row.
 *
 * This is the function that makes the whole imagery layer removable. Every
 * editorial slot on the home page goes through it, so with no approved asset
 * and the comps switched off it returns the catalogue's own photograph for the
 * hero, the scene and the focus lead — same composition, same frame, different
 * picture.
 *
 * Call it WITHOUT a fallback to mean "this slot needs a real photograph or
 * nothing at all", which is how the atmosphere band is gated.
 */
export function editorialImage(
  slot: EditorialSlot,
  fallback?: { imageUrl: string } | null,
): SiteImage | undefined {
  const approved = APPROVED_EDITORIAL[slot]
  if (approved) return approved

  const comp = EDITORIAL_COMPS[slot]
  if (comp) return comp

  if (!fallback) return undefined
  // Catalogue images are cut-outs, so they take the focal crop, not "room".
  return { src: fallback.imageUrl, fit: "cover", crop: "product" }
}

/**
 * Keyed by SLUG, not by position.
 *
 * It was once indexed by the product's position in the catalogue, taken modulo
 * three. The band draws its three frames through `byEditorialScale`, whose
 * picks are not positions 0/1/2 — so two frames collided and the same dressed
 * table appeared twice in one composition, which is the sort of thing a client
 * sees immediately and a developer never does. A slug cannot collide.
 *
 * Returns undefined for anything unmapped, so an unlisted product falls back to
 * its catalogue image rather than borrowing a photograph of a different one.
 */
export function inContextImage(slug: string): SiteImage | undefined {
  return APPROVED_IN_CONTEXT[slug] ?? IN_CONTEXT_COMPS[slug]
}

export function productImage(slug: string): SiteImage | undefined {
  return APPROVED_PRODUCTS[slug] ?? PRODUCT_COMPS[slug]
}

export function collectionImage(name: string): SiteImage | undefined {
  const key = name.toLowerCase()
  return APPROVED_COLLECTIONS[key] ?? COLLECTION_COMPS[key]
}

/**
 * Resolve a product to the props ProductFrame needs, falling back to whatever
 * the catalogue already holds. Call sites never branch on whether a substitute
 * exists — which is what keeps every image slot on the page safe by default.
 */
export function frameProps(
  product: { slug: string; imageUrl: string },
  fallbackCrop: "product" | "room" = "product",
) {
  const image = productImage(product.slug)
  return {
    src: image?.src ?? product.imageUrl,
    fit: image?.fit ?? ("cover" as const),
    crop: image?.crop ?? fallbackCrop,
  }
}
