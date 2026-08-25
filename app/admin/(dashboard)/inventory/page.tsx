import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { asc } from "drizzle-orm"
import { InventoryTable } from "@/components/admin/inventory-table"

export const metadata = { title: "Inventory — Premium Brand Trading Back Office" }

export default async function AdminInventoryPage() {
  const list = await db.select().from(products).orderBy(asc(products.name))
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-8 md:py-10">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Catalog</p>
        <h1 className="mt-2 font-serif text-4xl font-medium">Inventory</h1>
        <p className="mt-2 text-muted-foreground">Adjust pricing and stock levels. Low stock is 20 or fewer.</p>
      </header>
      <InventoryTable products={list} />
    </div>
  )
}
