"use server"

import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { orders, products } from "@/lib/db/schema"
import { requireAdmin } from "@/lib/admin-auth"
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status"

export async function updateOrderStatus(orderId: number, status: string) {
  await requireAdmin()
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return { ok: false, error: "Invalid status." }
  }
  await db.update(orders).set({ status }).where(eq(orders.id, orderId))
  revalidatePath("/admin")
  revalidatePath("/admin/orders")
  return { ok: true }
}

export async function updateProductStock(productId: number, stock: number) {
  await requireAdmin()
  const value = Math.trunc(Number(stock))
  if (!Number.isFinite(value) || value < 0) return { ok: false, error: "Invalid stock value." }
  await db.update(products).set({ stock: value }).where(eq(products.id, productId))
  revalidatePath("/admin/inventory")
  return { ok: true }
}

export async function updateProductPrice(productId: number, priceEuros: number) {
  await requireAdmin()
  const cents = Math.round(Number(priceEuros) * 100)
  if (!Number.isFinite(cents) || cents < 0) return { ok: false, error: "Invalid price." }
  await db.update(products).set({ priceCents: cents }).where(eq(products.id, productId))
  revalidatePath("/admin/inventory")
  return { ok: true }
}
