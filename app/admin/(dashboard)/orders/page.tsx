import { getAllOrders } from "@/lib/orders"
import { OrdersTable } from "@/components/admin/orders-table"

export const metadata = { title: "Orders — Premium Brand Trading Back Office" }

export default async function AdminOrdersPage() {
  const orders = await getAllOrders()
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-8 md:py-10">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Fulfilment</p>
        <h1 className="mt-2 font-serif text-4xl font-medium">Orders</h1>
        <p className="mt-2 text-muted-foreground">{orders.length} order{orders.length === 1 ? "" : "s"} in total.</p>
      </header>
      <OrdersTable orders={orders} />
    </div>
  )
}
