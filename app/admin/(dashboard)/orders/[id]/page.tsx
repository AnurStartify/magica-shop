import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { requireAdmin } from "@/lib/admin-auth"
import { getOrderWithItems } from "@/lib/orders"
import { formatEur } from "@/lib/format"
import { regionLabel } from "@/lib/shipping"
import { OrderStatusSelect } from "@/components/admin/order-status-select"

export const metadata = { title: "Order — Premium Brand Trading Back Office" }

/**
 * THE ORDER DETAIL — what the warehouse actually needs.
 *
 * The back office could list orders but never show one: the list renders a
 * customer, a total and a status, and there was no route beneath it.
 * `getOrderWithItems()` had been written in lib/orders.ts and never called from
 * anywhere, so the line items — the only part that says what to put in the box
 * — were unreachable outside the database. This page is that route.
 *
 * It is deliberately a plain document rather than a dashboard. The client's
 * described workflow is that an order arrives and gets handed to a warehouse,
 * so the two things that matter are that it can be read at a glance and that it
 * prints or forwards without losing anything. Quantities are the largest thing
 * on each row for the same reason.
 *
 * WHAT IS NOT HERE, on purpose:
 *
 *   · STOCK. The client's rule is that the exact quantity is internal, and this
 *     page is the one an order gets forwarded from. Availability was already
 *     enforced server-side in app/actions/checkout.ts before the order was
 *     written; nobody downstream needs the number. Inventory is where stock is
 *     read and changed.
 *   · SKU / barcode. There is no such column yet — a schema decision being
 *     deliberately postponed. When it lands it belongs in the items table below.
 *
 * Access is enforced by `requireAdmin()` as the FIRST statement of the page
 * body, before any row is read. The `(dashboard)` layout calls it too, but a
 * layout guard alone is not sufficient — see the note at the call site.
 */
export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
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

  const { id } = await params

  // The route segment is user input, so it is validated before it is trusted as
  // a primary key rather than handed to the query as-is.
  const orderId = Number(id)
  if (!Number.isInteger(orderId) || orderId <= 0) notFound()

  const data = await getOrderWithItems(orderId)
  if (!data) notFound()

  const { order, items } = data
  const units = items.reduce((n, i) => n + i.quantity, 0)

  const address = [
    order.customerName,
    order.address,
    `${order.postalCode} ${order.city}`.trim(),
    order.country,
  ].filter(Boolean)

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 md:py-10">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All orders
      </Link>

      <header className="mt-5 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Order</p>
          <h1 className="mt-2 font-serif text-4xl font-medium tabular-nums">{order.orderNumber}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {new Date(order.createdAt).toLocaleString("en-GB", {
              dateStyle: "full",
              timeStyle: "short",
            })}
            {" · "}
            {units} item{units === 1 ? "" : "s"}
          </p>
        </div>
        <OrderStatusSelect
          orderId={order.id}
          initialStatus={order.status}
          orderNumber={order.orderNumber}
        />
      </header>

      {/* ------------------------------------------------------- items to pick */}
      <section className="mt-8">
        <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Items to pick</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-5 py-3 text-xs font-medium text-muted-foreground">Product</th>
                <th className="px-3 py-3 text-center text-xs font-medium text-muted-foreground">
                  Qty
                </th>
                <th className="px-5 py-3 text-right text-xs font-medium text-muted-foreground">
                  Line
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4">
                    {/* The NAME AS SOLD, from order_items. Not joined back to
                        the live product row: a historic order must not change
                        because the catalogue was renamed afterwards. */}
                    <p className="text-sm font-medium">{item.productName}</p>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {formatEur(item.unitPriceCents)} each
                    </p>
                  </td>
                  <td className="px-3 py-4 text-center font-serif text-2xl font-medium tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="px-5 py-4 text-right text-sm tabular-nums">
                    {formatEur(item.unitPriceCents * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------------------------------------------- address + money side by side */}
      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Deliver to</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed">
            {address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <p className="mt-3 text-xs text-muted-foreground">{regionLabel(order.region)}</p>
          <a
            href={`mailto:${order.customerEmail}`}
            className="mt-1 inline-block text-sm text-primary underline-offset-4 hover:underline"
          >
            {order.customerEmail}
          </a>
        </section>

        <section>
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Totals</h2>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{formatEur(order.subtotalCents)}</dd>
            </div>
            {order.discountCents > 0 && (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="min-w-0 truncate text-muted-foreground">
                  Discount{order.promoCode ? ` (${order.promoCode})` : ""}
                </dt>
                <dd className="shrink-0 tabular-nums">−{formatEur(order.discountCents)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="tabular-nums">
                {order.shippingCents === 0 ? "Free" : formatEur(order.shippingCents)}
              </dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-3">
              <dt className="font-medium">Total</dt>
              <dd className="font-serif text-2xl font-medium tabular-nums">
                {formatEur(order.totalCents)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Cash on delivery — the courier collects the total above.
          </p>
        </section>
      </div>
    </div>
  )
}
