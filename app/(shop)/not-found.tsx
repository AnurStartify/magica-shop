import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { getShopContext } from "@/lib/i18n/server"

/**
 * The 404, inside the (shop) layout — so it keeps the header, the footer, the
 * cream ground and the visitor's language.
 *
 * There was no not-found surface anywhere, while `notFound()` is called from
 * both the product page and the order page. A mistyped URL, a stale collection
 * link or a deleted product dropped the visitor onto Next's default 404: no
 * chrome, no brand, English only. It is the cheapest possible way for a premium
 * site to look unfinished, and it is built here entirely from parts that
 * already existed.
 */
export default async function NotFound() {
  const { t } = await getShopContext()

  return (
    <div className="mx-auto flex min-h-[52svh] max-w-2xl flex-col items-start justify-center px-5 py-section md:px-8 md:py-section-lg">
      <p className="eyebrow eyebrow-rule">{t("notFound.eyebrow")}</p>
      <h1 className="mt-3 text-balance font-serif text-h2 font-normal leading-[1.08] md:text-h1">
        {t("notFound.title")}
      </h1>
      <p className="mt-4 max-w-[52ch] text-body leading-relaxed text-muted-foreground">
        {t("notFound.body")}
      </p>
      <Link
        href="/products"
        className="mt-6 inline-flex items-center gap-1.5 text-meta font-medium text-primary underline decoration-accent decoration-2 underline-offset-[6px] hover:decoration-primary"
      >
        {t("notFound.cta")}
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  )
}
