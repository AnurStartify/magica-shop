import { db } from "@/lib/db"
import { previewProductContent } from "./preview-catalogue"
import { products } from "@/lib/db/schema"
import { eq, desc, sql } from "drizzle-orm"
import { brandForCollection, sortCollections } from "@/lib/brands"
import { worldOrder } from "@/lib/worlds"

/**
 * What the STOREFRONT is allowed to know about a product.
 *
 * The client's rules are explicit: the exact stock quantity is hidden from
 * customers (they only ever see "In stock" / "Out of stock"), and the internal
 * SKU and barcode must never be visible to them. `db.select()` is a SELECT *
 * straight into client components, so the moment those columns exist they would
 * ship inside the RSC payload of every product page and be readable in
 * view-source — before anybody rendered them.
 *
 * So the boundary is drawn here, in the query, while it costs nothing:
 *
 *   PublicProduct  everything the shop may show. `stock` is collapsed to the
 *                  boolean `inStock` in SQL, so the number never leaves the
 *                  database.
 *   AdminProduct   the full row. Used only under app/admin/** and
 *                  app/actions/admin.ts.
 *
 * RULE: any column added to `products` is admin-only until it is deliberately
 * added to the projection below. SKU and barcode must never be added to it.
 */
const PUBLIC_COLUMNS = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  collection: products.collection,
  description: products.description,
  story: products.story,
  priceCents: products.priceCents,
  imageUrl: products.imageUrl,
  featured: products.featured,
  createdAt: products.createdAt,
  inStock: sql<boolean>`${products.stock} > 0`.as("in_stock"),
} as const

export type PublicProduct = {
  id: number
  slug: string
  name: string
  collection: string
  description: string
  story: string | null
  priceCents: number
  imageUrl: string
  featured: boolean
  createdAt: Date
  inStock: boolean
}

/** The full row, including stock and any future internal columns. Admin only. */
export type AdminProduct = typeof products.$inferSelect


/**
 * The PREVIEW CONTENT OVERLAY, applied to every row on its way out of here.
 *
 * The database holds six invented placeholder products. This substitutes a real
 * EGAN name, collection and photograph for each of them so the design can be
 * reviewed against a real catalogue — see lib/preview-catalogue.ts for where
 * the content came from and how each name was tied to its own photograph.
 *
 * It sits HERE, in the projection, rather than at each call site, and that is
 * the whole design: every surface in the shop reads products through these
 * functions, so the storefront grid, the product page, the bag drawer, the cart
 * page and the checkout summary all show the same name over the same picture
 * without one of them having to be told. A per-call-site overlay is exactly how
 * a bag ends up showing a placeholder thumbnail under a real product's name.
 *
 * PRICE AND STOCK ARE NOT TOUCHED. `priceCents` is what the customer is
 * charged — app/actions/checkout.ts re-reads it from the database and re-prices
 * the order server-side — so overlaying it would make the shop quote one number
 * and charge another. `id`, `slug` and `inStock` are identity and
 * availability and are equally untouched, which is why every link, every cart
 * line and every checkout still resolves to the same real row.
 *
 * Gated by PREVIEW_IMAGERY. Off — the default, and always production — this is
 * an identity function and the rows come out exactly as the database wrote them.
 */
function withPreviewContent(row: PublicProduct): PublicProduct {
  const preview = previewProductContent(row.slug)
  if (!preview) return row
  return {
    ...row,
    name: preview.name,
    collection: preview.collection,
    imageUrl: preview.imageUrl,
  }
}

export async function getAllProducts(): Promise<PublicProduct[]> {
  const rows = await db
    .select(PUBLIC_COLUMNS)
    .from(products)
    .orderBy(desc(products.featured), desc(products.createdAt))
  return rows.map(withPreviewContent)
}

export async function getFeaturedProducts(): Promise<PublicProduct[]> {
  const rows = await db
    .select(PUBLIC_COLUMNS)
    .from(products)
    .where(eq(products.featured, true))
    .limit(4)
  return rows.map(withPreviewContent)
}

export async function getProductBySlug(slug: string): Promise<PublicProduct | null> {
  const rows = await db.select(PUBLIC_COLUMNS).from(products).where(eq(products.slug, slug)).limit(1)
  return rows[0] ? withPreviewContent(rows[0]) : null
}

/** Distinct collection names, in merchandising order (see lib/brands.ts). */
export async function getCollections(): Promise<string[]> {
  const rows = await db.select({ collection: products.collection, slug: products.slug }).from(products)
  // Through the overlay, so the directory lists the same collection names the
  // product grid is grouped by.
  const names = rows.map((r) => previewProductContent(r.slug)?.collection ?? r.collection)
  return sortCollections(Array.from(new Set(names)))
}

/**
 * Collections with a representative image and a live product count — the shape
 * the home grid, the collections index and any future brand hub all need, so
 * the three cannot disagree about order or counts.
 */
export type CollectionSummary = {
  name: string
  image: string
  count: number
  brandId: string | null
}

export function summariseCollections(list: PublicProduct[]): CollectionSummary[] {
  const map = new Map<string, CollectionSummary>()
  for (const p of list) {
    const existing = map.get(p.collection)
    if (existing) existing.count += 1
    else
      map.set(p.collection, {
        name: p.collection,
        image: p.imageUrl,
        count: 1,
        brandId: brandForCollection(p.collection)?.id ?? null,
      })
  }
  // Featured worlds first, in their merchandising order, then the rest — so
  // the home page and the directory cannot disagree about what leads.
  return Array.from(map.keys())
    .sort((a, b) => {
      const [af, ap, an] = worldOrder(a)
      const [bf, bp, bn] = worldOrder(b)
      return af - bf || ap - bp || an.localeCompare(bn)
    })
    .map((name) => map.get(name)!)
}
