/**
 * PROTOTYPE IMAGERY — a removable layer over the real catalogue.
 *
 * ============================================================================
 * THESE ARE NOT OUR ASSETS. THEY MUST NOT REACH PRODUCTION.
 * ============================================================================
 *
 * The files under `public/egan-preview/` were fetched from the EGAN reference
 * site as COMPS, so the approved design could be judged against the kind of
 * photography the real brand actually publishes rather than against six
 * AI-rendered placeholders. That folder is gitignored and is never committed.
 *
 * This module used to live under `app/variation/` and was safe there by
 * construction: a prototype route could depend on whatever it liked. The
 * approved design is now the REAL homepage, so the boundary has to hold by
 * design rather than by location. Two rules do that:
 *
 *   1. ONE SWITCH. Set `PREVIEW_IMAGERY` to false — or delete
 *      `public/egan-preview/` and set it to false — and every slot on the page
 *      falls back to the catalogue's own photography. Nothing else moves: no
 *      layout change, no import to remove, no section to re-author. When the
 *      client's approved photography lands, it replaces the paths below and the
 *      switch stays on.
 *   2. EVERY SLOT HAS A FALLBACK. This was not true when the module sat under
 *      `app/variation/` — the four editorial slots (hero, scene, focus,
 *      atmosphere) passed their comp straight into `ProductFrame` with no `??`,
 *      so the header's own claim that deleting the folder "falls straight back
 *      to the catalogue" was false: a clean checkout would have rendered the
 *      real homepage with four blank frames, including a full-bleed 21:9 band.
 *      `editorialImage()` below is what makes the claim true.
 *
 * BEFORE ANY PRODUCTION DEPLOY: delete `public/egan-preview/` and set
 * `PREVIEW_IMAGERY` to false. Gitignore protects the git path only — `public/`
 * is copied verbatim into a build artifact, so a deploy taken from a working
 * tree would ship someone else's photography.
 *
 * Selection rules applied when choosing them:
 *   · only EGAN's OWN collections (Notting Hill, Smile, Giramondo) and their
 *     atelier photography are used in editorial slots
 *   · the licensed-character banners on that site (Winnie the Pooh, Stitch,
 *     Flintstones) were deliberately NOT downloaded — using someone else's
 *     licensed artwork as decorative UI is exactly what the brief forbids
 *   · Disney- and Marvel-branded PACKAGING shots were downloaded, reviewed on a
 *     contact sheet, and then deleted: a box carrying another company's logo is
 *     that company's branding, not product photography
 *   · product photography is used as product photography, never as decoration
 *
 * WHAT THIS EXERCISE REVEALED, and the reason `fit` exists at all
 *
 * EGAN's product shots are CUT-OUTS ON PURE WHITE. Our product frames use
 * `object-cover` inside a 4:5 card on an alabaster ground — which crops a
 * cut-out badly and merges its white background into the card. So every
 * packshot below declares `fit: "contain"`, which is what ProductFrame's `fit`
 * prop was built for. That finding is worth more than the comps themselves: the
 * frame needs a per-image fit policy the day real photography lands.
 */

/**
 * THE SWITCH. False makes every function here return undefined, and the page
 * renders entirely from the catalogue.
 */
export const PREVIEW_IMAGERY = true

export type PreviewImage = {
  src: string
  /** Cut-outs must be contained; lifestyle scenes fill. */
  fit?: "cover" | "contain"
  /** "room" keeps the environment; "product" applies the focal crop. */
  crop?: "product" | "room"
}

const P = "/egan-preview"

/** The four slots that carry a picture rather than a product. */
export type EditorialSlot = "hero" | "focus" | "scene" | "atmosphere"

/**
 * Editorial slots. Each is a SLOT, so a client image drops in unchanged.
 *
 * Typed as Partial on purpose: absence has to be expressible, or the call sites
 * cannot be written to survive it.
 */
export const EDITORIAL_IMAGES: Partial<Record<EditorialSlot, PreviewImage>> = PREVIEW_IMAGERY
  ? {
      /**
       * The hero. An atelier shot: two hands carving a small ceramic figure on a
       * turntable, warm light, real depth of field. It carries craft, human warmth
       * and a small charming object all at once — which is the whole brief in one
       * frame, and it contains no licensed artwork.
       */
      hero: { src: `${P}/P1311378.jpg`, fit: "cover", crop: "room" },
      /**
       * The collection-in-focus lead, and the single most on-brief image in the
       * set: a breakfast table in morning light — real fruit, real linen, warm
       * wood — where the Disney association is carried ENTIRELY by the products
       * sitting on it. Nobody had to put a character into the interface.
       *
       * It sits in the collection-in-focus block because that block IS product
       * presentation ("here is a collection, here are its pieces"), which is the
       * one context the brief allows licensed artwork in. Never a decorative banner.
       */
      focus: {
        src: `${P}/183013_3_1616d881-6ed2-4098-91e2-c33a419cc8a2.jpg`,
        fit: "cover",
        crop: "room",
      },
      /** The editorial scene card on the Selected shelf. Tableware in a warm interior. */
      scene: { src: `${P}/NottingHill_Egan.jpg`, fit: "cover", crop: "room" },
      /** The atmosphere band. A domestic kitchen in daylight — a real room. */
      atmosphere: {
        src: `${P}/Egan_SMILE_Barattoli_sito_web.jpg`,
        fit: "cover",
        crop: "room",
      },
    }
  : {}

/** Collection doorways — lifestyle, one per world. */
const COLLECTION_IMAGES: Record<string, PreviewImage> = {
  heirlooms: { src: `${P}/Notting-Hill-menu.jpg`, fit: "cover", crop: "room" },
  collectibles: { src: `${P}/Giramondo_menu.jpg`, fit: "cover", crop: "room" },
  wearables: {
    src: `${P}/smile_e87abd76-fa1f-40a7-b41a-b83f771b6b89.jpg`,
    fit: "cover",
    crop: "room",
  },
}

/**
 * Products. All cut-outs on white, hence `fit: "contain"` throughout — see the
 * note at the top of this file.
 */
const PRODUCT_IMAGES: Record<string, PreviewImage> = {
  "heritage-storybook": { src: `${P}/183013.jpg`, fit: "contain" },
  "spinning-teacup-ornament": { src: `${P}/135005.jpg`, fit: "contain" },
  "castle-snow-globe": { src: `${P}/130013.jpg`, fit: "contain" },
  "celestial-ears": { src: `${P}/136042.jpg`, fit: "contain" },
  "enchanted-pin-set": { src: `${P}/135011.jpg`, fit: "contain" },
  "starlight-tumbler": { src: `${P}/135010.jpg`, fit: "contain" },
}

/**
 * IN-CONTEXT shots, for the brand band only.
 *
 * The band is a dark room with one light in it. Cut-out packshots on white read
 * there as white stickers pasted onto plum — precisely the failure the band was
 * rebuilt to remove. These are pieces photographed on a real surface, so they
 * have a ground to stand on and a foot that can sink into the night.
 *
 * A finding worth keeping: the BAND needs lifestyle frames and the GRID needs
 * cut-outs. One catalogue, two registers.
 */
const IN_CONTEXT: Record<string, PreviewImage> = {
  // Hands lifting a piece out of its box in a kitchen — the only comp with a
  // person in it, and the one that earns the largest lit frame.
  "heritage-storybook": { src: `${P}/135011_3.jpg`, fit: "cover", crop: "room" },
  // A dressed table with a vase behind it.
  "spinning-teacup-ornament": { src: `${P}/135005_3.jpg`, fit: "cover", crop: "room" },
  // An open set with flowers alongside.
  "starlight-tumbler": {
    src: `${P}/135004_3_0ec162eb-fa5c-4e7f-b9d2-f68f4d2f6b51.jpg`,
    fit: "cover",
    crop: "room",
  },
}

/**
 * An editorial slot, resolved against a real catalogue row.
 *
 * This is the function that makes the module removable. Every editorial slot on
 * the homepage goes through it, so switching `PREVIEW_IMAGERY` off returns the
 * catalogue's own photograph for the hero, the scene and the focus lead — same
 * composition, same frame, different picture.
 *
 * `atmosphere` is the one slot with no fallback and it is called without one on
 * purpose: it is a photograph of a ROOM, and the catalogue holds no rooms. Its
 * section is gated on this returning something, because a full-bleed 21:9 band
 * with nothing in it is worse than no band.
 */
export function editorialImage(
  slot: EditorialSlot,
  fallback?: { imageUrl: string } | null,
): PreviewImage | undefined {
  const preview = EDITORIAL_IMAGES[slot]
  if (preview) return preview
  if (!fallback) return undefined
  // Catalogue images are cut-outs, so they take the focal crop, not "room".
  return { src: fallback.imageUrl, fit: "cover", crop: "product" }
}

/**
 * Keyed by SLUG, not by position.
 *
 * It was indexed by the product's position in the catalogue, taken modulo three.
 * The band draws its three frames through `byEditorialScale`, whose picks are
 * not positions 0/1/2 — so two frames collided and the same dressed table
 * appeared twice in one composition, which is the sort of thing a client sees
 * immediately and a developer never does. A slug cannot collide.
 *
 * Returns undefined for anything unmapped, so an unlisted product falls back to
 * its catalogue image rather than borrowing a photograph of a different one.
 */
export function previewInContext(slug: string): PreviewImage | undefined {
  return PREVIEW_IMAGERY ? IN_CONTEXT[slug] : undefined
}

export function previewProduct(slug: string): PreviewImage | undefined {
  return PREVIEW_IMAGERY ? PRODUCT_IMAGES[slug] : undefined
}

export function previewCollection(name: string): PreviewImage | undefined {
  return PREVIEW_IMAGERY ? COLLECTION_IMAGES[name.toLowerCase()] : undefined
}

/**
 * Resolve a product to the props ProductFrame needs, falling back to whatever
 * the catalogue already holds. Call sites never branch on whether a comp
 * exists — which is what makes switching this module off a one-line change.
 */
export function frameProps(
  product: { slug: string; imageUrl: string },
  fallbackCrop: "product" | "room" = "product",
) {
  const preview = previewProduct(product.slug)
  return {
    src: preview?.src ?? product.imageUrl,
    fit: preview?.fit ?? ("cover" as const),
    crop: preview?.crop ?? fallbackCrop,
  }
}
