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
import { ORDER_STATUSES } from "@/lib/order-status"
import { updateOrderStatus } from "@/app/actions/admin"

/**
 * The status control, on its own.
 *
 * The orders list has an identical one inlined, but that whole list is a client
 * component because it is a grid of controls. The detail page is a server
 * component that reads the order directly, so the one interactive thing on it
 * is lifted out here rather than dragging the entire page across the boundary.
 *
 * Same server action, same optimistic-with-rollback behaviour as the list.
 */
export function OrderStatusSelect({
  orderId,
  initialStatus,
  orderNumber,
}: {
  orderId: number
  initialStatus: string
  orderNumber: string
}) {
  const [pending, startTransition] = useTransition()
  const [status, setStatus] = useState(initialStatus)

  function change(next: string) {
    const previous = status
    setStatus(next)
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, next)
      if (res.ok) {
        toast.success(`Order marked ${next}`)
      } else {
        setStatus(previous)
        toast.error(res.error ?? "Could not update order")
      }
    })
  }

  return (
    <Select value={status} onValueChange={(v) => change(v as string)} disabled={pending}>
      <SelectTrigger className="h-9 w-40 capitalize" aria-label={`Status for ${orderNumber}`}>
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
  )
}
