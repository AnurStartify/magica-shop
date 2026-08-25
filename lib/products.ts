import { db } from "@/lib/db"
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

export async function getAllProducts(): Promise<PublicProduct[]> {
  return db
    .select(PUBLIC_COLUMNS)
    .from(products)
    .orderBy(desc(products.featured), desc(products.createdAt))
}

export async function getFeaturedProducts(): Promise<PublicProduct[]> {
  return db.select(PUBLIC_COLUMNS).from(products).where(eq(products.featured, true)).limit(4)
}

export async function getProductBySlug(slug: string): Promise<PublicProduct | null> {
  const rows = await db.select(PUBLIC_COLUMNS).from(products).where(eq(products.slug, slug)).limit(1)
  return rows[0] ?? null
}

/** Distinct collection names, in merchandising order (see lib/brands.ts). */
export async function getCollections(): Promise<string[]> {
  const rows = await db.select({ collection: products.collection }).from(products)
  return sortCollections(Array.from(new Set(rows.map((r) => r.collection))))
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
