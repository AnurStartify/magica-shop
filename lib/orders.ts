import "server-only"
import { db } from "@/lib/db"
import { orders, orderItems } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"

export async function getOrderByNumber(orderNumber: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .limit(1)
  if (!order) return null
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id))
  return { order, items }
}

export async function getAllOrders() {
  return db.select().from(orders).orderBy(desc(orders.createdAt))
}

export async function getOrderWithItems(id: number) {
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
  if (!order) return null
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id))
  return { order, items }
}

export { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status"
