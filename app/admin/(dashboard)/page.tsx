import { requireAdmin } from "@/lib/admin-auth"
import Link from "next/link"
import { db } from "@/lib/db"
import { orders, products } from "@/lib/db/schema"
import { getAllOrders } from "@/lib/orders"
import { formatEur } from "@/lib/format"
import { sql, lte, gt } from "drizzle-orm"
import { OrderStatusBadge } from "@/components/admin/order-status-badge"

export const metadata = { title: "Overview — Premium Brand Trading Back Office" }

const LOW_STOCK_THRESHOLD = 20

export default async function AdminOverviewPage() {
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

  const allOrders = await getAllOrders()

  const revenueCents = allOrders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalCents, 0)
  const processingCount = allOrders.filter((o) => o.status === "processing").length

  const [{ count: lowStock } = { count: 0 }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(lte(products.stock, LOW_STOCK_THRESHOLD))

  const [{ count: inStock } = { count: 0 }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(gt(products.stock, 0))

  const recent = allOrders.slice(0, 6)

  const stats = [
    { label: "Revenue", value: formatEur(revenueCents), hint: "Excludes cancelled" },
    { label: "Orders", value: String(allOrders.length), hint: `${processingCount} processing` },
    { label: "Products in stock", value: String(inStock), hint: `${lowStock} low` },
  ]

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 md:py-10">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl font-medium">Overview</h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-2 font-serif text-3xl font-medium tabular-nums">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-primary underline-offset-4 hover:underline">
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="rounded-xl border border-border bg-card px-5 py-10 text-center text-muted-foreground">
            No orders yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <ul className="divide-y divide-border">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium tabular-nums">{o.orderNumber}</p>
                    <p className="truncate text-sm text-muted-foreground">{o.customerName}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <OrderStatusBadge status={o.status} />
                    <span className="font-serif text-lg font-medium tabular-nums">{formatEur(o.totalCents)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
