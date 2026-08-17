import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"

export async function getAllProducts() {
  return db.select().from(products).orderBy(desc(products.featured), desc(products.createdAt))
}

export async function getFeaturedProducts() {
  return db.select().from(products).where(eq(products.featured, true)).limit(3)
}

export async function getProductBySlug(slug: string) {
  const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1)
  return rows[0] ?? null
}

export async function getCollections() {
  const rows = await db.select({ collection: products.collection }).from(products)
  return Array.from(new Set(rows.map((r) => r.collection)))
}
