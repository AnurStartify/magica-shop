"use client"

import { useState } from "react"
import { Check, Languages, Coins, MapPin, X } from "lucide-react"

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { usePreferences } from "./preferences-provider"
import { useRegion } from "./region-provider"
import { RegionOptions } from "./region-switcher"
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/dictionaries"
import { CURRENCIES, CURRENCY_DEFS, type CurrencyCode } from "@/lib/currency"
import { cn } from "@/lib/utils"

/**
 * Language, currency and delivery region in one sheet.
 *
 * Three separate dropdowns would have cost three controls in a 375px header
 * row, and none of them would have had a comfortable tap target. One chip
 * opens one sheet, and the sheet gives each choice a full-width 56px row —
 * which is also where the region list already lives, so the same six regions
 * are picked from the same component here as in the header dialog.
 */
export function PreferencesMenu({ className }: { className?: string }) {
  const { locale, currency, setLocale, setCurrency, t } = usePreferences()
  const { region } = useRegion()
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label={t("header.prefs")}
            className={cn(
              "tap inline-flex h-11 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-eyebrow font-semibold tracking-[0.04em] text-foreground",
              className,
            )}
          >
            {/* The region code rides along here now that the navy delivery
                strip no longer owns the top of every page — one glanceable
                chip for the three things that change what the visitor sees,
                instead of a coloured band above the brand mark. */}
            {LOCALE_META[locale].short}
            <span className="text-gold-ink" aria-hidden>
              ·
            </span>
            <span className="tabular-nums">{CURRENCY_DEFS[currency].short}</span>
            <span className="text-gold-ink" aria-hidden>
              ·
            </span>
            <span className="tabular-nums">{region.code}</span>
          </button>
        }
      />

      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="max-h-[90svh] gap-0 overflow-y-auto overflow-x-clip rounded-t-3xl p-0"
      >
        <div className="sticky top-0 z-10 bg-popover px-4 pb-3 pt-2.5">
          <div className="mx-auto h-1 w-10 rounded-full bg-border" aria-hidden />
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <SheetTitle className="font-serif text-[1.35rem] font-medium leading-tight">
                {t("prefs.title")}
              </SheetTitle>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                {t("prefs.subtitle")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("common.close")}
              className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="grid gap-6 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* ------------------------------------------------------ Language */}
          <Group icon={<Languages className="size-3.5" />} label={t("prefs.language")}>
            <div className="grid grid-cols-2 gap-2">
              {LOCALES.map((l) => (
                <Choice
                  key={l}
                  active={l === locale}
                  onClick={() => setLocale(l as Locale)}
                  lead={LOCALE_META[l].short}
                  caption={LOCALE_META[l].name}
                />
              ))}
            </div>
          </Group>

          {/* ------------------------------------------------------ Currency */}
          <Group icon={<Coins className="size-3.5" />} label={t("prefs.currency")}>
            <div className="grid grid-cols-2 gap-2">
              {CURRENCIES.map((c) => (
                <Choice
                  key={c}
                  active={c === currency}
                  onClick={() => setCurrency(c as CurrencyCode)}
                  lead={CURRENCY_DEFS[c].short}
                  caption={CURRENCY_DEFS[c].name}
                />
              ))}
            </div>
            <p className="mt-2 text-[11.5px] leading-snug text-muted-foreground">
              {t("prefs.rateNote")}
            </p>
          </Group>

          {/* -------------------------------------------------------- Region */}
          <Group icon={<MapPin className="size-3.5" />} label={t("prefs.region")}>
            <RegionOptions />
          </Group>

          <Button
            size="lg"
            className="h-13 w-full rounded-full"
            onClick={() => setOpen(false)}
          >
            {t("common.close")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Group({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        <span className="text-accent-foreground">{icon}</span>
        {label}
      </h3>
      <div className="mt-2.5">{children}</div>
    </section>
  )
}

/** A 60px choice tile — big enough to hit without aiming. */
function Choice({
  active,
  onClick,
  lead,
  caption,
}: {
  active: boolean
  onClick: () => void
  lead: string
  caption: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-15 min-w-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors",
        active
          ? "border-accent bg-[color-mix(in_oklab,var(--gold)_13%,var(--card))]"
          : "border-border bg-card active:bg-secondary/60",
      )}
    >
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-serif text-[1.05rem] font-medium leading-none">{lead}</span>
        <span className="truncate text-[11.5px] leading-snug text-muted-foreground">{caption}</span>
      </span>
      <Check
        className={cn("size-4 shrink-0 text-accent transition-opacity", active ? "opacity-100" : "opacity-0")}
        aria-hidden
      />
    </button>
  )
}
