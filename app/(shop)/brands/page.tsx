import { BrandRow } from "@/components/shop/brand-row"
import { inContextImage } from "@/lib/imagery"
import { getAllProducts } from "@/lib/products"
import { brandForCollection, getBrands } from "@/lib/brands"
import { getShopContext } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  const { t } = await getShopContext()
  return { title: t("brands.title") }
}

/**
 * The brand index — the page that answers "which brands are available".
 *
 * With one live brand this is deliberately a short page: a title, the brand
 * band, and an honest line saying more will be added. That is the truth of the
 * business today, and a short true page reads better than a padded one. The
 * moment a second brand goes live in lib/brands.ts it appears here, in the
 * header menu, in the footer and in the catalogue's filter panel, with no work.
 */
export default async function BrandsPage() {
  const [all, { t }] = await Promise.all([getAllProducts(), getShopContext()])

  const counts: Record<string, number> = {}
  for (const brand of getBrands()) counts[brand.id] = 0
  for (const p of all) {
    const id = brandForCollection(p.collection)?.id
    if (id && id in counts) counts[id] += 1
  }

  return (
    <div className="py-section md:py-section-lg">
      <header className="mx-auto mb-8 max-w-6xl px-5 md:mb-12 md:px-8">
        <p className="eyebrow eyebrow-rule">{t("brands.eyebrow")}</p>
        <h1 className="mt-3 font-serif text-h2 font-normal md:text-h1">{t("brands.title")}</h1>
        <p className="mt-3 max-w-md text-body leading-relaxed text-muted-foreground">
          {t("brands.lead")}
        </p>
      </header>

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

      <p className="mx-auto mt-6 max-w-6xl px-5 text-caption text-muted-foreground md:mt-8 md:px-8">
        {t("brands.more")}
      </p>
    </div>
  )
}
