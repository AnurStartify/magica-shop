"use client"

import { useState } from "react"
import { Check, ChevronDown, Globe, Truck } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useRegion } from "./region-provider"
import { formatPrice } from "@/lib/format"
import type { RegionId } from "@/lib/shipping"
import { cn } from "@/lib/utils"

function DeliveryPrice({ cents }: { cents: number }) {
  return <span className="tabular-nums">{cents === 0 ? "Free" : formatPrice(cents)}</span>
}

function RegionOptions({ onPick }: { onPick: () => void }) {
  const { regionId, regions, setRegionId } = useRegion()
  return (
    <div className="grid gap-2">
      {regions.map((r) => {
        const active = r.id === regionId
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              setRegionId(r.id as RegionId)
              onPick()
            }}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
              active
                ? "border-accent bg-accent/10 ring-1 ring-accent/40"
                : "border-border bg-card hover:bg-secondary/60",
            )}
            aria-pressed={active}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-lg" aria-hidden>
              {r.flag}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="font-medium">{r.label}</span>
                {active && <Check className="size-4 text-accent-foreground" />}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{r.description}</span>
            </span>
            <span className="shrink-0 text-right text-sm">
              <span className="block font-medium">
                <DeliveryPrice cents={r.shippingCents} />
              </span>
              <span className="block text-[11px] text-muted-foreground">
                free over {formatPrice(r.freeThresholdCents)}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Compact pill for the header. Shows the current region + its base delivery price.
 */
export function RegionPill({ className }: { className?: string }) {
  const { region, hydrated } = useRegion()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent-foreground transition-colors hover:bg-accent/20",
            className,
          )}
          aria-label={`Delivering to ${region.label}. Change delivery region.`}
        >
          <Truck className="size-3.5" aria-hidden />
          <span aria-hidden>{region.flag}</span>
          <span className="hidden sm:inline">{region.label}</span>
          <span className="text-accent-foreground/70">·</span>
          <span className="tabular-nums">
            {hydrated ? (region.shippingCents === 0 ? "Free" : `from ${formatPrice(region.shippingCents)}`) : "…"}
          </span>
          <ChevronDown className="size-3.5 opacity-70" aria-hidden />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-2xl font-medium">
            <Globe className="size-5 text-accent-foreground" />
            Where are we delivering?
          </DialogTitle>
          <DialogDescription>
            Delivery is priced honestly by region — and it&apos;s free once you pass each region&apos;s threshold.
          </DialogDescription>
        </DialogHeader>
        <RegionOptions onPick={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

/**
 * Inline block for cart / product / checkout. Shows label + a "Change" action.
 */
export function RegionInline({ className }: { className?: string }) {
  const { region } = useRegion()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className={cn("flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3", className)}>
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-lg" aria-hidden>
            {region.flag}
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Delivering to</span>
            <span className="block truncate text-sm font-medium">{region.label}</span>
          </span>
        </span>
        <DialogTrigger asChild>
          <button
            type="button"
            className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary"
          >
            Change
          </button>
        </DialogTrigger>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-2xl font-medium">
            <Globe className="size-5 text-accent-foreground" />
            Where are we delivering?
          </DialogTitle>
          <DialogDescription>
            Delivery is priced honestly by region — and it&apos;s free once you pass each region&apos;s threshold.
          </DialogDescription>
        </DialogHeader>
        <RegionOptions onPick={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
