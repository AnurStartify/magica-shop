import Link from "next/link"
import { inContextImage } from "@/lib/imagery"
import { ArrowRight } from "lucide-react"

import { BrandRow } from "@/components/shop/brand-row"
import { getAllProducts } from "@/lib/products"
import { brandForCollection, getBrands, COMPANY } from "@/lib/brands"
import { getShopContext } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  // The layout's title template already appends the company name, so this is
  // the section label rather than the name again.
  const { t } = await getShopContext()
  return { title: t("nav.company") }
}

/**
 * Who the company is.
 *
 * The brief's first navigation requirement is that a visitor immediately
 * understands who the company is, and until now the storefront had no company
 * surface at all — every route was a commerce step and the only sentence of
 * identity anywhere was a placeholder-brand tagline in the footer.
 *
 * This page is deliberately a STRUCTURE, not a story. Premium Brand Trading's
 * positioning, heritage, licensing wording and market claims are the client's
 * to write, and none of them exist yet, so `company.lead` ships as an empty
 * string and the paragraph simply does not render. What the page does say is
 * only what the client has told us and what the code can prove: the company's
 * name, and the brands it represents, counted from the live catalogue.
 *
 * When the client supplies copy it drops into `company.lead` (and, per brand,
 * into `Brand.description` in lib/brands.ts) and this page fills out with no
 * layout work.
 */
export default async function CompanyPage() {
  const [all, { t }] = await Promise.all([getAllProducts(), getShopContext()])

  const counts: Record<string, number> = {}
  for (const brand of getBrands()) counts[brand.id] = 0
  for (const p of all) {
    const id = brandForCollection(p.collection)?.id
    if (id && id in counts) counts[id] += 1
  }

  return (
    <div className="pb-section md:pb-section-lg">
      {/* No hero image and no CTA button: this is the one page on the site that
          is not selling anything, and the restraint is the point. */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-5 py-section md:px-8 md:py-section-lg">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-rule">{t("company.eyebrow")}</p>
            <h1 className="mt-3 text-balance font-serif text-h2 font-normal leading-[1.08] md:text-h1 lg:text-display">
              {COMPANY.name}
            </h1>
            {/* CLIENT COPY SLOT — renders nothing until `company.lead` is filled
                in, in both dictionaries. Do not write it on their behalf. */}
            {t("company.lead") && (
              <p className="mt-5 max-w-[60ch] text-lead leading-relaxed text-muted-foreground">
                {t("company.lead")}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto mb-7 max-w-6xl px-5 md:mb-9 md:px-8">
        <div className="hairline" aria-hidden />
        <h2 className="mt-7 font-serif text-h3 font-normal md:mt-9 md:text-h2">
          {t("company.brandsTitle")}
        </h2>
      </section>

              {/* The plate's ground is plum, so its frames need photography with a
            ROOM in it. Without this the band falls back to `product.imageUrl`,
            which under the EGAN content overlay is a cut-out on pure white —
            three white rectangles pasted onto a dark panel. Same resolver, same
            per-image anchor, as the home page. */}
        <BrandRow
          products={all}
          counts={counts}
          heading={false}
          bandClassName="night-deep"
          imageFor={(p) => inContextImage(p.slug)}
        />

      <div className="mx-auto mt-7 max-w-6xl px-5 md:mt-9 md:px-8">
        <Link
          href="/brands"
          className="inline-flex items-center gap-1.5 text-meta font-medium text-primary underline decoration-accent decoration-2 underline-offset-[6px] hover:decoration-primary"
        >
          {t("company.brandsLink")}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  )
}
