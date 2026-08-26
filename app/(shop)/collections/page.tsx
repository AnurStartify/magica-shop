import { CollectionTiles } from "@/components/shop/collection-tiles"
import { collectionImage } from "@/lib/imagery"
import { getAllProducts, summariseCollections } from "@/lib/products"
import { getShopContext } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  const { t } = await getShopContext()
  return { title: t("collections.title") }
}

/**
 * The collections index.
 *
 * "Which collections exist" is one of the five things the brief says a visitor
 * must be able to answer immediately, and until now a collection had no address
 * at all — it was a scroll position on the home page and a query string on the
 * catalogue. This is the door.
 *
 * It is deliberately not a new content type: every tile is derived from the
 * live catalogue and links straight into the filtered catalogue, so there is no
 * second place to maintain, and nothing here has to be re-authored when the
 * client's real collections replace the placeholders.
 */
export default async function CollectionsPage() {
  const [all, { t }] = await Promise.all([getAllProducts(), getShopContext()])
  const collections = summariseCollections(all)

  return (
    <div className="mx-auto max-w-6xl px-5 py-section md:px-8 md:py-section-lg">
      <header className="mb-8 md:mb-12">
        <p className="eyebrow eyebrow-rule">{t("collections.eyebrow")}</p>
        <h1 className="mt-3 font-serif text-h2 font-normal md:text-h1">
          {t("collections.title")}
        </h1>
        {t("collections.lead") && (
          <p className="mt-3 max-w-md text-body leading-relaxed text-muted-foreground">
            {t("collections.lead")}
          </p>
        )}
      </header>

      {collections.length > 0 ? (
        /* THE REGISTER IS CHOSEN BY COUNT, not fixed.

           This page was pinned to the calm "index" register — uniform tiles,
           denser columns, no stagger, no glow — and the reason was sound: the
           reference storefront runs 38 collections across four licensors, and a
           grid of full editorial doorways is unusable at that size.

           But it is not that size. At three collections the calm register is
           not calm, it is empty: three identical rectangles on ivory, which is
           the generic-shop grid this page exists to not be. The scaling
           argument still holds, so it is expressed as a threshold rather than
           as a permanent choice — the editorial doorways while the catalogue is
           small enough to compose, the directory the moment it is not.

           Same component, same links, same counts. Only the register moves.

           `imageFor` matters as much: without it a tile falls back to its first
           product's photograph, which under the preview content overlay is a
           cut-out packshot on white — a white card standing in a lit archway. A
           doorway needs a room. */
        <CollectionTiles
          variant={collections.length <= 6 ? "worlds" : "index"}
          imageFor={collectionImage}
          collections={collections}
          countLabel={(n) => `${n} ${t(n === 1 ? "common.piece" : "common.pieces")}`}
        />
      ) : (
        <p className="text-meta text-muted-foreground">{t("collections.empty")}</p>
      )}
    </div>
  )
}
