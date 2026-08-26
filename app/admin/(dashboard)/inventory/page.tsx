import { requireAdmin } from "@/lib/admin-auth"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { asc } from "drizzle-orm"
import { InventoryTable } from "@/components/admin/inventory-table"

export const metadata = { title: "Inventory — Premium Brand Trading Back Office" }

export default async function AdminInventoryPage() {
  // AUTHENTICATION, AT THE PAGE BOUNDARY — not only in the layout.
  //
  // The `(dashboard)` layout also calls this, and that alone was not enough.
  // In the App Router a layout and its page render CONCURRENTLY: the layout's
  // `redirect()` sets a 307 on the response, but the page has already run, and
  // Next streams its rendered payload into that redirect's BODY. A browser
  // follows the redirect and never shows it — `curl` reads it straight off.
  //
  // Verified before this guard existed: an unauthenticated request to
  // /admin/orders/1 returned 307 with a 28KB body containing the order number,
  // its status, the customer's email address, product names and every money
  // figure. /admin/inventory leaked stock values, which the client's own rule
  // says must never leave the back office.
  //
  // Awaiting it HERE, as the first statement, is what fixes it: `redirect()`
  // throws before a single row is read, so there is no data to render and
  // nothing to leak into the body. The layout keeps its call — this is the
  // authoritative gate, that one is defence in depth.
  await requireAdmin()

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
