"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatEur } from "@/lib/format"
import { getRegion } from "@/lib/shipping"
import { ORDER_STATUSES } from "@/lib/order-status"
import { updateOrderStatus } from "@/app/actions/admin"
import type { Order } from "@/lib/db/schema"

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [pending, startTransition] = useTransition()
  const [statuses, setStatuses] = useState<Record<number, string>>(
    Object.fromEntries(orders.map((o) => [o.id, o.status])),
  )

  function changeStatus(orderId: number, status: string) {
    const previous = statuses[orderId]
    setStatuses((s) => ({ ...s, [orderId]: status }))
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, status)
      if (res.ok) {
        toast.success(`Order marked ${status}`)
      } else {
        setStatuses((s) => ({ ...s, [orderId]: previous }))
        toast.error(res.error ?? "Could not update order")
      }
    })
  }

  if (orders.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-card px-5 py-16 text-center text-muted-foreground">
        No orders yet.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {orders.map((o) => {
        const region = getRegion(o.region)
        return (
          <div
            key={o.id}
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 md:flex-row md:items-center md:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <p className="text-sm font-medium tabular-nums">{o.orderNumber}</p>
                <span className="text-xs text-muted-foreground">
                  {new Date(o.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <p className="mt-1 truncate text-sm">
                {o.customerName} · <span className="text-muted-foreground">{o.customerEmail}</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {region?.label ?? o.region} · {o.city}, {o.country}
                {o.promoCode ? ` · ${o.promoCode}` : ""}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 md:justify-end">
              <span className="font-serif text-xl font-medium tabular-nums">{formatEur(o.totalCents)}</span>
              <Select
                value={statuses[o.id]}
                onValueChange={(v) => changeStatus(o.id, v as string)}
                disabled={pending}
              >
                <SelectTrigger className="h-9 w-36 capitalize" aria-label={`Status for ${o.orderNumber}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )
      })}
    </div>
  )
}
