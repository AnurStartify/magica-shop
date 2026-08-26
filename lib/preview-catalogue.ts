import { PREVIEW_IMAGERY } from "./preview-imagery"
import type { MessageKey } from "./i18n/dictionaries"

/**
 * PROTOTYPE CATALOGUE CONTENT — real EGAN products, over placeholder rows.
 *
 * ============================================================================
 * NOT OUR CONTENT. PREVIEW ONLY. NEVER PRODUCTION.
 * ============================================================================
 *
 * The database holds six invented placeholder products ("Enchanted Icons Pin
 * Set", "Castle Snow Globe") in three invented collections (Heirlooms,
 * Collectibles, Wearables). They were fine as a build fixture and they are the
 * reason the storefront read as a generic demo shop rather than as a real
 * EGAN catalogue.
 *
 * This module maps each of those six rows onto a REAL EGAN product, so the
 * design can be reviewed against real names in real collections. It changes no
 * database row, no schema and no migration — it is a read-side overlay applied
 * in lib/products.ts, and it is gated by the same `PREVIEW_IMAGERY` switch as
 * the photography. Off — which is the default, and always production — every
 * surface renders the database's own rows exactly as before.
 *
 * WHERE THIS CONTENT CAME FROM. Every name, collection and price below was read
 * off egan.it/en-ww, and each product's name, price and photograph were taken
 * from the SAME product page's OpenGraph tags, so a name can never end up over
 * another product's photograph. Every packshot was then opened and looked at to
 * confirm it shows the object its name claims. Nothing here is invented, and no
 * name has been "tidied": EGAN publishes several of these in Italian on their
 * English store ("Tisaniera Notting Hill Ml 420"), and they are reproduced
 * exactly as published.
 *
 * PRICE IS DELIBERATELY NOT OVERLAID, and this is the one place the overlay
 * stops short. app/actions/checkout.ts re-reads price from the database and
 * re-prices the order server-side before writing it — correctly, because a
 * client-supplied price is not to be trusted. If this overlay changed the
 * displayed price, the shop would quote EGAN's RRP and then charge the
 * database's, which is a real integrity bug rather than a cosmetic one. So the
 * prices on screen stay the row's own. EGAN's own RRP is recorded beside each
 * entry for whoever loads the real catalogue later.
 *
 * WHAT IS ALLOWED IN HERE. The house rule on licensed artwork has not moved:
 * licensed characters may appear as PRODUCT PRESENTATION — a packshot of a
 * licensed product, a photograph of that product on a real table — and never as
 * decorative UI. So the doorway and editorial images below are all product-in-
 * context photography from EGAN's own shoots. None of the licensed character
 * key-art banners on their site was downloaded or used.
 */

export type PreviewProduct = {
  /** Exactly as EGAN publishes it. Never edited, translated or tidied. */
  name: string
  /** The real EGAN collection this product belongs to. */
  collection: string
  /** Verified packshot — the image from this product's own EGAN page. */
  imageUrl: string
  /** EGAN's own RRP in EUR, for reference only. NOT rendered — see the header. */
  rrpEur: string
}

const P = "/egan-preview"

/**
 * Six database rows, six real EGAN products, two per collection.
 *
 * The key is the database slug, so the product's URL, its cart line, its stock
 * and its price all stay exactly what they were — only what the customer reads
 * and sees changes.
 */
export const PREVIEW_PRODUCTS: Record<string, PreviewProduct> = PREVIEW_IMAGERY
  ? {
      // --- Winnie the Pooh -------------------------------------------------
      "heritage-storybook": {
        name: "Winnie the Pooh Cookie Jar",
        collection: "Winnie the Pooh",
        imageUrl: `${P}/eg-pooh-cookie-jar.jpg`,
        rrpEur: "54,90",
      },
      "spinning-teacup-ornament": {
        name: "Winnie the Pooh LED Lamp Green",
        collection: "Winnie the Pooh",
        imageUrl: `${P}/eg-pooh-led-lamp-green.jpg`,
        rrpEur: "28,90",
      },

      // --- Sette nani (the Seven Dwarfs) -----------------------------------
      "celestial-ears": {
        name: "Mug Doc",
        collection: "Sette nani",
        imageUrl: `${P}/eg-nani-mug-doc.jpg`,
        rrpEur: "16,50",
      },
      "enchanted-pin-set": {
        name: "Bowl Dopey Ø 13",
        collection: "Sette nani",
        imageUrl: `${P}/eg-nani-bowl-dopey.jpg`,
        rrpEur: "15,50",
      },

      // --- Notting Hill, EGAN's own house collection -----------------------
      "starlight-tumbler": {
        name: "Set 2 Mug Blu E Verde Notting Hill Ml 420",
        collection: "Notting Hill",
        imageUrl: `${P}/eg-nh-set2-mug-blu-verde.jpg`,
        rrpEur: "37,90",
      },
      "castle-snow-globe": {
        name: "Tisaniera Notting Hill Ml 420",
        collection: "Notting Hill",
        imageUrl: `${P}/eg-nh-tisaniera.jpg`,
        rrpEur: "26,90",
      },
    }
  : {}

/**
 * The worlds, restated for the real collections.
 *
 * `lib/worlds.ts` is the editorial layer over collection names — which one
 * leads, what light it carries, which doorway it takes. Its three entries are
 * keyed to the placeholder collection names, so with those names overlaid the
 * lookups would all miss and every doorway would collapse to the same default
 * frame and the house accent. This is the same three worlds re-keyed, so the
 * approved composition survives the rename: three doorways at three heights, in
 * three desaturated lights.
 *
 * Winnie the Pooh leads. It carries the hero and the collection-in-focus block,
 * and the editorial photography for both slots is from that collection — which
 * is the whole point of putting it first rather than a preference: the hero's
 * picture and the hero's name have to be the same collection.
 *
 * Shape matches `World` in lib/worlds.ts. `storyKey` stays null everywhere,
 * exactly as it is for the real worlds: EGAN's collection descriptions are the
 * client's to write and none is invented here.
 */
export const PREVIEW_WORLDS: {
  collection: string
  accent: "lavender" | "sea" | "rose"
  frame: "portal" | "distant" | "near"
  featured: boolean
  position: number
  storyKey: MessageKey | null
}[] = PREVIEW_IMAGERY
  ? [
      { collection: "Winnie the Pooh", accent: "lavender", frame: "portal", featured: true, position: 0, storyKey: null },
      { collection: "Sette nani", accent: "sea", frame: "distant", featured: true, position: 1, storyKey: null },
      { collection: "Notting Hill", accent: "rose", frame: "near", featured: true, position: 2, storyKey: null },
    ]
  : []

/** The overlay for one row, or undefined when the switch is off. */
export function previewProductContent(slug: string): PreviewProduct | undefined {
  return PREVIEW_PRODUCTS[slug]
}
