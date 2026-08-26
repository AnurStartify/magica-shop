import type { ReactNode } from "react"
import Link from "next/link"

import { Seal } from "./brand"
import { getShopContext } from "@/lib/i18n/server"
import { cheapestShippingCents } from "@/lib/shipping"
import { brandHref, getBrands, COMPANY } from "@/lib/brands"

/**
 * The storefront footer.
 *
 * This is the seal's home, and the reason the header does not have to carry it.
 *
 * A medallion identity only works on the web when it is given one place to be
 * large: at 132px on an obsidian ground the ring type, the laurels and the web
 * address all resolve as they were drawn, where at 28px in a header row they
 * turn to mud. So the header carries a typographic lockup for wayfinding and
 * the footer carries the full mark as a SIGNATURE — which means every page
 * closes on the company rather than on a shop. For a house whose entire
 * proposition is representing other people's brands, that is the right last
 * impression.
 *
 * The clear space around the mark is doing as much work as the mark. Nothing
 * else is allowed in that zone.
 */
export async function SiteFooter() {
  const { t, money } = await getShopContext()
  const brands = getBrands()

  return (
    <footer className="bg-surface-dark text-primary-foreground">
      {/* ------------------------------------------------------- The signature */}
      <div
        data-seal-zone
        className="relative flex flex-col items-center px-5 pb-14 pt-20 text-center md:pb-20 md:pt-28"
      >
        <Seal size={112} mdSize={132} tone="dark" />
        <p className="mt-6 text-eyebrow font-medium uppercase tracking-[0.24em] text-primary-foreground/55">
          {COMPANY.name}
        </p>
      </div>

      {/* -------------------------------------------------------- Wayfinding */}
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-t border-primary-foreground/12 pt-10 md:grid-cols-4 md:gap-8 md:pt-12">
          <FooterColumn title={t("footer.shop")}>
            <FooterLink href="/products">{t("footer.shopAll")}</FooterLink>
            <FooterLink href="/collections">{t("nav.collections")}</FooterLink>
            <FooterLink href="/cart">{t("footer.yourBag")}</FooterLink>
          </FooterColumn>

          {/* Mapped from lib/brands, so brand two appears down here for free. */}
          <FooterColumn title={t("nav.brands")}>
            {brands.map((brand) => (
              <FooterLink key={brand.id} href={brandHref(brand)}>
                {brand.name}
              </FooterLink>
            ))}
            <FooterLink href="/brands">{t("common.viewAll")}</FooterLink>
          </FooterColumn>

          <FooterColumn title={t("footer.company")}>
            <FooterLink href="/company">{t("nav.company")}</FooterLink>
            <FooterLink href="/admin">{t("footer.backOffice")}</FooterLink>
          </FooterColumn>

          <FooterColumn title={t("footer.delivery")}>
            <p className="max-w-xs py-1 text-meta leading-relaxed text-primary-foreground/60">
              {t("footer.deliveryBody", { amount: money(cheapestShippingCents()) })}
            </p>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-primary-foreground/12 py-6 text-[0.6875rem] tracking-[0.08em] text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {"© "}
            {new Date().getFullYear()} {t("footer.rights")}
          </span>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      {/* Not gold. Four bright-gold headings competed with the one thing in
          this footer that has to be metal — the seal directly above them. In
          champagne they read as structure and the mark reads as the signature,
          which is the whole reason the seal lives down here. Size, weight and
          tracking are untouched. */}
      <h3 className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-primary-foreground/55">
        {title}
      </h3>
      <div className="mt-3.5 flex flex-col">{children}</div>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-block w-fit py-1.5 text-meta text-primary-foreground/70 transition-colors hover:text-primary-foreground"
    >
      {children}
    </Link>
  )
}
