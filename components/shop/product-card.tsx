"use client"

import Link from "next/link"

import type { PublicProduct } from "@/lib/products"
import { brandForCollection } from "@/lib/brands"
import { ProductFrame, type FrameImage } from "./product-frame"
import { useMoney, useT } from "./preferences-provider"

/**
 * Product tile.
 *
 * The most restrained component on the site, on purpose.
 *
 *   ground   alabaster, a champagne hairline, a 5px radius. No arch, no
 *            collection tint, no pattern. The photograph is the card.
 *   crop     a single 4:5 at every breakpoint, so a €28 ornament and a €300
 *            heirloom sit at one optical scale. That consistency is the
 *            strongest "curated" signal available, and it is the reason the
 *            decoration had to go rather than be toned down.
 *   brand    printed on every tile. This is the hierarchy made visible at the
 *            merchandising level, and it is what stops the site collapsing back
 *            into "Premium Brand Trading = EGAN" the moment brand two arrives.
 *   name     clamped to two lines WITH the space for two reserved, so the price
 *            lands on the same baseline in every column once real product names
 *            arrive. A ragged price row is the most reliable tell of an
 *            uncurated shop.
 *   badge    one maximum, and only Out of stock — a soft bar across the foot of
 *            the picture rather than a coloured pill. Never a quantity.
 */
export function ProductCard({
  product,
  priority = false,
  scene = false,
  image,
}: {
  product: PublicProduct
  priority?: boolean
  /** Substitute photograph + fit. Undefined on the live site. */
  image?: FrameImage
  /**
   * Show the piece as a SCENE rather than a plate: a landscape crop with the
   * focal zoom switched off, so the surface it stands on, its own photographed
   * shadow and the air around it survive.
   *
   * Reserved for ONE card per shelf. A grid of scenes has no rhythm and loses
   * the single optical scale that makes a row of prices comparable; a grid of
   * plates with one scene in it is a magazine spread. Off by default, so every
   * existing shelf is unchanged.
   */
  scene?: boolean
}) {
  const soldOut = !product.inStock
  const brand = brandForCollection(product.collection)
  const { money } = useMoney()
  const t = useT()

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col focus-visible:outline-none"
      data-reveal="tile"
    >
      <ProductFrame
        src={image?.src ?? product.imageUrl}
        alt={product.name}
        priority={priority}
        fit={image?.fit ?? "cover"}
        sizes={
          scene
            ? "(max-width: 639px) 46vw, (max-width: 1023px) 62vw, 46vw"
            : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 23vw"
        }
        shape="plain"
        mat="none"
        tint="bg-card"
        edge="border-border"
        crop={image?.crop ?? (scene ? "room" : "product")}
        position={image?.position}
        ratio={scene ? "aspect-[4/5] md:aspect-[7/5]" : "aspect-[4/5]"}
        // The lift shadow reads from a token with the neutral value as its
        // fallback, so a surface can tint every cast shadow on the page
        // without this component knowing about it.
        className="transition-[transform,box-shadow] duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_-24px_var(--shadow-lift,rgba(16,16,20,0.28))] group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background"
        mediaClassName="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      >
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-card/93 py-1.5 text-center text-[0.5625rem] font-medium uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm">
            {t("product.soldOutBadge")}
          </span>
        )}
      </ProductFrame>

      {brand && (
        <span className="mt-3.5 text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
          {brand.name}
        </span>
      )}
      <h3 className="mt-1.5 line-clamp-2 min-h-[2.6em] text-pretty font-serif text-lead font-normal leading-[1.3] transition-colors group-hover:text-gold-ink">
        {product.name}
      </h3>
      <p className="mt-1 font-serif text-lead font-medium tabular-nums">
        {money(product.priceCents)}
      </p>
    </Link>
  )
}
