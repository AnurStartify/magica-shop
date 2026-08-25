// The company and the brands it represents.
//
// This is the layer the whole storefront was missing: until now the site had a
// single wordmark and a flat list of collections, which structurally asserted
// "the site IS the brand". Premium Brand Trading represents EGAN today and will
// represent more brands later, so the hierarchy has to be
//
//   Company (Premium Brand Trading)
//     -> Brand   (EGAN, then brand 2, brand 3, ...)
//        -> Collection  (products.collection, a free-text column)
//           -> Product
//
// It is config rather than database on purpose. The project has no drizzle-kit
// and no migrations folder, so `lib/db/schema.ts` cannot be changed safely — and
// the brand layer is needed for the UI now, not for persistence. Every consumer
// imports the FUNCTIONS below, never the `BRANDS` array, so the day the client
// is ready this file can swap its private array for a cached query behind the
// identical exported signatures and nothing else changes.
//
// The migration target, for when that day comes (do not execute now):
//
//   brands      (id text pk, name text, slug text unique, logo_url text,
//                tagline text, position int default 0, status text default 'draft')
//   collections (id serial pk, brand_id text references brands(id),
//                slug text unique, name text, position int default 0)
//   products    add collection_id int references collections(id),
//               add sku text unique, add barcode text unique
//
// Keep `products.collection` as a denormalised display column so no storefront
// component has to change. `sku` and `barcode` are ADMIN-ONLY — see the
// `PublicProduct` projection in lib/products.ts.
//
// NOTHING in this file is invented brand information. The company name, the
// brand name and the one line about what EGAN represents are exactly what the
// client stated; every other slot is left null for the client to fill.

export type Brand = {
  /** Stable id. Written into URLs and filter state — never rename. */
  id: string
  /** Display name, exactly as the client writes it. */
  name: string
  /** URL segment. */
  slug: string
  /**
   * One line describing what the brand represents. Client-supplied only —
   * leave `null` rather than writing positioning copy on their behalf.
   */
  description: string | null
  /**
   * Path to a supplied logo asset. `null` renders the typographic lockup, which
   * is the treatment the brand row is designed around; a real asset drops into
   * a reserved, fixed-height area with no reflow.
   */
  logoUrl: string | null
  /**
   * Collections belonging to this brand, in merchandising order. An empty array
   * on the primary brand means "everything not claimed by another brand" — see
   * `brandForCollection`. The real EGAN collection names are an open question
   * for the client; nothing is guessed here.
   */
  collections: string[]
  /** `live` brands are navigable. `draft` ones are reserved but not shown. */
  status: "live" | "draft"
}

export const COMPANY = {
  name: "Premium Brand Trading",
  /** For the tightest slots — the phone header lockup and favicons. */
  shortName: "PBT",
} as const

/**
 * Private. Import the functions below instead, so this can become a query later
 * without touching a single call site.
 */
const BRANDS: Brand[] = [
  {
    id: "egan",
    name: "EGAN",
    slug: "egan",
    description: null,
    logoUrl: null,
    collections: [],
    status: "live",
  },
]

/** Brands that are live, in merchandising order. */
export function getBrands(): Brand[] {
  return BRANDS.filter((b) => b.status === "live")
}

/**
 * The house's lead brand — the one that owns any collection nobody else claims.
 * Returns undefined only if every brand is a draft.
 */
export function primaryBrand(): Brand | undefined {
  return getBrands()[0]
}

/** True once the company represents more than one live brand. */
export function isMultiBrand(): boolean {
  return getBrands().length > 1
}

export function getBrand(slug: string | undefined | null): Brand | undefined {
  if (!slug) return undefined
  const needle = slug.toLowerCase()
  return getBrands().find((b) => b.slug === needle || b.id === needle)
}

/**
 * Which brand a collection belongs to.
 *
 * While the client has not yet told us which `products.collection` values are
 * EGAN's, the lead brand acts as the catch-all — which is correct today, since
 * EGAN is the only brand. As soon as a brand declares an explicit `collections`
 * list, that list wins, and once a second brand goes live an unclaimed
 * collection resolves to nothing rather than being silently attributed.
 */
export function brandForCollection(collection: string): Brand | undefined {
  const brands = getBrands()
  const claimed = brands.find((b) =>
    b.collections.some((c) => c.toLowerCase() === collection.toLowerCase()),
  )
  if (claimed) return claimed
  if (brands.length === 1) return brands[0]
  return undefined
}

/** Collections grouped under their brand, in brand order, unclaimed ones last. */
export function groupCollectionsByBrand(
  collections: string[],
): { brand: Brand | null; collections: string[] }[] {
  const groups: { brand: Brand | null; collections: string[] }[] = getBrands().map((brand) => ({
    brand,
    collections: [],
  }))
  const unclaimed: string[] = []

  for (const name of collections) {
    const brand = brandForCollection(name)
    const group = brand ? groups.find((g) => g.brand?.id === brand.id) : undefined
    if (group) group.collections.push(name)
    else unclaimed.push(name)
  }

  const result = groups.filter((g) => g.collections.length > 0)
  if (unclaimed.length > 0) result.push({ brand: null, collections: unclaimed })
  return result
}

/**
 * Sort key for a collection: its brand's position, then its position inside
 * that brand's declared order, then alphabetical. Merchandising order is a
 * design decision — it should not be whatever order Postgres happens to return.
 */
export function collectionOrder(collection: string): [number, number, string] {
  const brands = getBrands()
  const brand = brandForCollection(collection)
  const brandIndex = brand ? brands.findIndex((b) => b.id === brand.id) : brands.length
  const within = brand
    ? brand.collections.findIndex((c) => c.toLowerCase() === collection.toLowerCase())
    : -1
  return [brandIndex, within === -1 ? Number.MAX_SAFE_INTEGER : within, collection.toLowerCase()]
}

export function sortCollections(collections: string[]): string[] {
  return [...collections].sort((a, b) => {
    const [ab, aw, an] = collectionOrder(a)
    const [bb, bw, bn] = collectionOrder(b)
    return ab - bb || aw - bw || an.localeCompare(bn)
  })
}

/* -------------------------------------------------------------------------- */
/*  Links                                                                     */
/* -------------------------------------------------------------------------- */

export function brandHref(brand: Brand): string {
  return `/brands/${brand.slug}`
}

/**
 * The catalogue, filtered to one collection.
 *
 * The raw collection name is used rather than a slug because it is the value
 * the catalogue filters on, and `Catalog` validates it against the live list
 * before honouring it — so a stale or hand-edited link degrades to "no filter"
 * instead of an empty grid.
 */
export function collectionHref(collection: string): string {
  return `/products?collection=${encodeURIComponent(collection)}`
}

/** The catalogue, filtered to one brand. */
export function brandProductsHref(brand: Brand): string {
  return `/products?brand=${encodeURIComponent(brand.id)}`
}
