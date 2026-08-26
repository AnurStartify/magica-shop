"use client"

import { useState } from "react"
import { Check, ChevronDown, Clock, Globe, ShieldCheck, Truck, X } from "lucide-react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useRegion, useRegionCopy } from "./region-provider"
import { useMoney, useT } from "./preferences-provider"
import type { RegionId, ShippingRegion } from "@/lib/shipping"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*  Shared pieces                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The two-letter country badge from the concept deck. Emoji flags were the
 * previous treatment and they are not dependable: Windows renders a regional
 * indicator pair as the bare letters anyway, so half the platforms showed
 * "BA" in a system font inside a decorative tile. This draws the badge, which
 * is both what the deck specifies and the same on every device.
 */
export function RegionBadge({
  code,
  className,
  tone = "light",
}: {
  code: string
  className?: string
  tone?: "light" | "dark"
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-md font-semibold tabular-nums tracking-[0.04em]",
        tone === "light"
          ? "bg-primary text-primary-foreground"
          : "bg-primary-foreground/15 text-primary-foreground",
        className,
      )}
    >
      {code}
    </span>
  )
}

/** Delivery cost, or the word Free when this region is over its threshold. */
function Cost({ cents }: { cents: number }) {
  const { money } = useMoney()
  const t = useT()
  return <span className="tabular-nums">{cents === 0 ? t("common.free") : money(cents)}</span>
}

/**
 * One selectable region row, used by the dialog, the preferences sheet and the
 * home delivery section — so the six regions are described identically wherever
 * they appear and there is exactly one place to change how they read.
 *
 * Layout is a two-row grid rather than three flex columns. The old three-column
 * row put the name and the price in competition for the same 375px: whichever
 * lost got truncated. Here the name owns line one with the price, and the
 * transit time and threshold own line two, so nothing has to shrink and nothing
 * can clip.
 */
function RegionRow({
  region,
  active,
  tone = "light",
  onPick,
}: {
  region: ShippingRegion
  active: boolean
  tone?: "light" | "dark"
  onPick: (id: RegionId) => void
}) {
  const copy = useRegionCopy()
  const { money } = useMoney()
  const t = useT()

  return (
    <button
      type="button"
      onClick={() => onPick(region.id)}
      aria-pressed={active}
      className={cn(
        "flex w-full min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
        tone === "light"
          ? active
            ? "border-accent bg-[color-mix(in_oklab,var(--gold)_13%,var(--card))]"
            : "border-border bg-card active:bg-secondary/60"
          : active
            ? "border-accent bg-primary-foreground/12 text-primary-foreground"
            : "border-primary-foreground/15 bg-primary-foreground/[0.06] text-primary-foreground active:bg-primary-foreground/12",
      )}
    >
      <RegionBadge code={region.code} tone={tone} className="size-10 text-[11px]" />

      <span className="grid min-w-0 flex-1 gap-1">
        {/* Line 1 — name and price, the two things a buyer is comparing. */}
        <span className="flex items-baseline justify-between gap-2.5">
          <span className="min-w-0 text-pretty font-serif text-[0.95rem] font-medium leading-tight">
            {copy.name(region.id)}
          </span>
          <span
            className={cn(
              "shrink-0 whitespace-nowrap font-serif text-[0.95rem] font-medium tabular-nums",
              active && tone === "light" && "text-accent-foreground",
            )}
          >
            {money(region.shippingCents)}
          </span>
        </span>

        {/* Line 2 — transit time and the free-delivery threshold. */}
        <span
          className={cn(
            "flex items-baseline justify-between gap-2.5 text-[11.5px] leading-snug",
            tone === "light" ? "text-muted-foreground" : "text-primary-foreground/65",
          )}
        >
          <span className="min-w-0 truncate">{copy.eta(region.id)}</span>
          <span className="shrink-0 whitespace-nowrap tabular-nums">
            {t("region.freeOver", { amount: money(region.freeThresholdCents) })}
          </span>
        </span>
      </span>

      <Check
        className={cn(
          "size-4 shrink-0 transition-opacity",
          active ? "text-accent opacity-100" : "opacity-0",
        )}
        aria-hidden
      />
    </button>
  )
}

/** The six regions as a selectable list. One source, every entry point. */
export function RegionOptions({
  onPick,
  tone = "light",
  columns = false,
}: {
  onPick?: () => void
  tone?: "light" | "dark"
  /**
   * Two columns from sm. Six full-width rows are right inside a bottom sheet,
   * and wrong on the home page, where stretched to 1152px they ran a third of
   * the way down the page. RegionRow already wraps rather than truncates, so it
   * survives the narrower cell unchanged.
   */
  columns?: boolean
}) {
  const { regionId, regions, setRegionId } = useRegion()
  return (
    <div className={cn("grid min-w-0 gap-2", columns && "sm:grid-cols-2")}>
      {regions.map((r) => (
        <RegionRow
          key={r.id}
          region={r}
          tone={tone}
          active={r.id === regionId}
          onPick={(id) => {
            setRegionId(id)
            onPick?.()
          }}
        />
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Dialog                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * The region picker. On a phone it is a bottom sheet — anchored to the thumb,
 * with the list scrolling under a fixed heading — and it becomes a centred
 * dialog once there is room for one.
 *
 * `overflow-x-clip` is deliberate: `overflow-y:auto` alone makes the CSS spec
 * compute overflow-x to `auto` as well, which put a horizontal scrollbar in
 * this dialog. `clip` gives vertical scrolling without ever creating a
 * horizontal scroll container.
 */
function RegionDialogBody({ onPick }: { onPick: () => void }) {
  const t = useT()
  return (
    <DialogContent
      showCloseButton={false}
      className={cn(
        "fixed inset-x-0 bottom-0 top-auto left-0 w-full max-w-none translate-x-0 translate-y-0 gap-3",
        "max-h-[88svh] overflow-y-auto overflow-x-clip rounded-b-none rounded-t-3xl p-4",
        "pb-[max(1.25rem,env(safe-area-inset-bottom))]",
        "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl",
      )}
    >
      <div className="mx-auto mb-1 h-1 w-10 shrink-0 rounded-full bg-border sm:hidden" aria-hidden />
      <DialogHeader className="min-w-0 flex-row items-start justify-between gap-3 p-0">
        <div className="min-w-0">
          <DialogTitle className="flex items-center gap-2 font-serif text-[1.35rem] font-medium leading-tight sm:text-2xl">
            <Globe className="size-5 shrink-0 text-accent-foreground" aria-hidden />
            {t("region.dialogTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px] leading-snug">
            {t("region.dialogLead")}
          </DialogDescription>
        </div>
        <DialogClose
          render={
            <button
              type="button"
              aria-label={t("common.close")}
              className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          }
        />
      </DialogHeader>

      <RegionOptions onPick={onPick} />

      <p className="flex items-center justify-center gap-2 text-center text-[11.5px] leading-snug text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0 text-accent" aria-hidden />
        {t("region.cashEverywhere")}
      </p>
    </DialogContent>
  )
}

/** Wraps any trigger in the shared region dialog. */
export function RegionDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children}
      <RegionDialogBody onPick={() => setOpen(false)} />
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */
/*  Entry points                                                              */
/* -------------------------------------------------------------------------- */

/**
 * The navy strip under the announcement row — the region's permanent home.
 *
 * Everything on it is `shrink-0` except the region name, and the name is given
 * the whole remaining track, so at 375px the two things that must never be lost
 * — the country and its delivery price — are both fully rendered. The entire
 * 44px strip is the trigger; "Change" is a span inside it rather than a nested
 * button, so it reads as the affordance without competing for the tap.
 */
export function RegionBar({ className }: { className?: string }) {
  const { region } = useRegion()
  const copy = useRegionCopy()
  const t = useT()
  const { money } = useMoney()

  return (
    <RegionDialog>
      <DialogTrigger
        render={
          <button
            type="button"
            className={cn(
              "group/region flex min-h-11 w-full items-center gap-2.5 py-1.5 pl-4 pr-3 text-left text-primary-foreground",
              className,
            )}
            aria-label={t("region.changeAria", { region: copy.name(region.id) })}
          >
            <RegionBadge code={region.code} tone="dark" className="size-6 text-[10px]" />

            <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
              <span className="min-w-0 truncate text-[12.5px] font-medium">
                {copy.name(region.id)}
              </span>
              <span className="shrink-0 text-accent/70" aria-hidden>
                ·
              </span>
              <span className="shrink-0 whitespace-nowrap text-[12.5px] tabular-nums text-primary-foreground/85">
                {money(region.shippingCents)}
              </span>
            </span>

            {/* Solid gold with midnight type rather than gold-on-navy: the
                tinted version was the least legible text on the strip at
                4.2:1, on the one element that has to read as a button. */}
            <span className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-accent pl-2.5 pr-1.5 text-[11.5px] font-semibold text-[color:var(--ink)] transition-colors group-active/region:bg-accent/85">
              {t("common.change")}
              <ChevronDown className="size-3.5" aria-hidden />
            </span>
          </button>
        }
      />
    </RegionDialog>
  )
}

/**
 * Compact region control for the product page, the bag and checkout.
 *
 * Two rows on a phone: who and where on top, the delivery figures underneath.
 * The old single row had the label, the country and a Change button fighting
 * over one line, which is what made it read as a squeezed desktop component.
 */
export function RegionInline({
  className,
  showFigures = true,
}: {
  className?: string
  showFigures?: boolean
}) {
  const { region } = useRegion()
  const copy = useRegionCopy()
  const t = useT()
  const { money } = useMoney()

  return (
    <RegionDialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={t("region.changeAria", { region: copy.name(region.id) })}
            className={cn(
              "group/inline flex w-full min-w-0 flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 text-left transition-colors active:bg-secondary/50",
              className,
            )}
          >
            {/* Row one is the country's alone. Sharing it with the Change
                affordance is what truncated "Bosnia & Herzegovi…" at 375px —
                and the region's name is the one thing on this control that must
                never be abbreviated. The action moves to row two, where it sits
                beside the figures it changes. */}
            <span className="flex w-full min-w-0 items-center gap-2.5">
              <RegionBadge code={region.code} tone="light" className="size-9 text-[10.5px]" />
              <span className="grid min-w-0 flex-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {t("region.deliveringTo")}
                </span>
                <span className="text-pretty font-serif text-[1rem] font-medium leading-tight text-foreground">
                  {copy.name(region.id)}
                </span>
              </span>
            </span>

            {showFigures && (
              <>
                <span className="hairline w-full" aria-hidden />
                {/* Wraps rather than truncates. Cost, transit time and the
                    action need ~290px between them and a 375px screen has 291
                    — so at the tightest the action drops to its own line
                    instead of eating "2–4 working days" from the right. */}
                <span className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-2 text-[12px] text-muted-foreground">
                  <span className="flex shrink-0 items-center gap-1">
                    <Truck className="size-3.5 shrink-0 text-accent-foreground" aria-hidden />
                    <span className="font-medium tabular-nums text-foreground">
                      <Cost cents={region.shippingCents} />
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <Clock className="size-3.5 shrink-0 text-accent-foreground" aria-hidden />
                    <span className="whitespace-nowrap">{copy.eta(region.id)}</span>
                  </span>
                  <span className="ml-auto inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full border border-accent/45 bg-accent/12 pl-2.5 pr-1.5 text-[11.5px] font-semibold text-accent-foreground transition-colors group-active/inline:bg-accent/25">
                    {t("common.change")}
                    <ChevronDown className="size-3.5" aria-hidden />
                  </span>
                </span>
              </>
            )}

            {/* With the figures hidden the control is one row, so the action
                has to live on it. */}
            {!showFigures && (
              <span className="flex w-full justify-end">
                <span className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-accent/45 bg-accent/12 pl-3 pr-2 text-[11.5px] font-semibold text-accent-foreground transition-colors group-active/inline:bg-accent/25">
                  {t("common.change")}
                  <ChevronDown className="size-3.5" aria-hidden />
                </span>
              </span>
            )}
          </button>
        }
      />
    </RegionDialog>
  )
}

/**
 * The region as ONE ROW, for the bag drawer.
 *
 * `RegionInline` is a ~110px card. That is right on the cart page and at
 * checkout, where it has room to state the delivery cost and the transit time
 * beside the country. In the drawer it was the tallest single element in a
 * bottom panel that had already squeezed the item list down to a 40px sliver —
 * the list was rendering one clipped thumbnail and a native scrollbar, and the
 * quantity stepper and line price had been pushed out of view entirely.
 *
 * So the drawer gets a control sized for a drawer. Same `RegionDialog`, same
 * trigger semantics, same aria label — the only thing that changed is how much
 * vertical space the trigger occupies. The cost and ETA are not lost: they are
 * on the delivery line of the summary directly beneath, and in full on the cart
 * page and at checkout.
 */
export function RegionCompact({ className }: { className?: string }) {
  const { region } = useRegion()
  const copy = useRegionCopy()
  const t = useT()

  return (
    <RegionDialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={t("region.changeAria", { region: copy.name(region.id) })}
            className={cn(
              "flex h-10 w-full min-w-0 items-center gap-2.5 rounded-full border border-border bg-card pl-1.5 pr-3.5 text-left transition-colors hover:bg-secondary/40 active:bg-secondary/60",
              className,
            )}
          >
            <RegionBadge code={region.code} tone="light" className="size-7 text-[10px]" />
            {/* The country truncates before the label does: with a long name at
                375px something has to give, and "Delivering to" is recoverable
                from context in a way the destination is not. */}
            <span className="min-w-0 flex-1 truncate text-caption text-muted-foreground">
              {t("region.deliveringTo")}{" "}
              <span className="font-medium text-foreground">{copy.name(region.id)}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-gold-ink">
              {t("common.change")}
              <ChevronDown className="size-3" aria-hidden />
            </span>
          </button>
        }
      />
    </RegionDialog>
  )
}
