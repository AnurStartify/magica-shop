// Pure catalogue filtering/sorting. Kept free of React — and, now, free of
// formatting: a price band describes its cut points in EUR cents and the UI
// renders the label in the visitor's language and currency. A formatted euro
// string baked in here would have made the filter labels the one place in the
// shop that could not follow the currency selector.

export type FilterableProduct = {
  name: string
  description: string
  collection: string
  priceCents: number
  /** Availability only — the exact quantity never leaves the database. */
  inStock: boolean
  featured: boolean
}

/**
 * A price band. `kind` plus `from`/`to` (EUR cents) are the label's raw
 * material; `test` is the rule. The UI turns the two into a string — see
 * `bandLabel` in components/shop/catalog.tsx.
 */
export type PriceBand = {
  id: string
  kind: "under" | "between" | "over"
  from?: number
  to?: number
  test: (cents: number) => boolean
}

export type CatalogFilters = {
  query: string
  /** Brand id, from lib/brands. Null = every brand. */
  brand: string | null
  collection: string | null
  band: string | null
  inStock: boolean
}

/** Facet to leave out — used to compute "how many if I picked this" counts. */
export type Facet = "brand" | "collection" | "band" | "inStock"

/**
 * Resolves a collection name to its brand id. Passed in rather than imported so
 * this module stays pure and free of the brand config — the same reason it is
 * free of React and of currency formatting.
 */
export type BrandResolver = (collection: string) => string | undefined

export type SortKey = "featured" | "price-asc" | "price-desc" | "name"

/** Offered in this order; the labels live in lib/i18n under `sort.<key>`. */
export const SORT_KEYS: SortKey[] = ["featured", "price-asc", "price-desc", "name"]

/**
 * Price bands derived from the live catalogue rather than hard-coded, so they
 * always describe the real price range. Tap targets beat a dual-thumb slider on
 * a phone. Returns [] when the catalogue is too narrow to split meaningfully —
 * in that case the price group is simply not offered.
 */
export function buildPriceBands(products: FilterableProduct[]): PriceBand[] {
  if (products.length < 3) return []
  const prices = products.map((p) => p.priceCents)
  const lo = Math.min(...prices)
  const hi = Math.max(...prices)
  if (lo === hi) return []

  const STEP = 500 // round cut points to whole €5 so labels read like money
  const round = (c: number) => Math.round(c / STEP) * STEP
  const a = round(lo + (hi - lo) / 3)
  const b = round(lo + ((hi - lo) * 2) / 3)
  if (a <= lo || b <= a || b >= hi) return []

  return [
    { id: "lo", kind: "under", to: a, test: (c) => c < a },
    { id: "mid", kind: "between", from: a, to: b, test: (c) => c >= a && c < b },
    { id: "hi", kind: "over", from: b, test: (c) => c >= b },
  ]
}

export function applyFilters<T extends FilterableProduct>(
  list: T[],
  f: CatalogFilters,
  bands: PriceBand[],
  skip?: Facet,
  brandOf?: BrandResolver,
): T[] {
  const q = f.query.trim().toLowerCase()
  return list.filter((p) => {
    // The haystack includes the collection and the brand: those are the two
    // words the whole architecture is built around, and a search that cannot
    // find either contradicts "how to find products".
    if (q) {
      const brand = brandOf?.(p.collection) ?? ""
      const haystack = `${p.name} ${p.description} ${p.collection} ${brand}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (skip !== "brand" && f.brand && brandOf?.(p.collection) !== f.brand) return false
    if (skip !== "collection" && f.collection && p.collection !== f.collection) return false
    if (skip !== "band" && f.band) {
      const active = bands.find((x) => x.id === f.band)
      if (active && !active.test(p.priceCents)) return false
    }
    if (skip !== "inStock" && f.inStock && !p.inStock) return false
    return true
  })
}

export function sortProducts<T extends FilterableProduct>(list: T[], sort: SortKey): T[] {
  const sorted = [...list]
  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => a.priceCents - b.priceCents)
      break
    case "price-desc":
      sorted.sort((a, b) => b.priceCents - a.priceCents)
      break
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name))
      break
    default:
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured))
  }
  return sorted
}
