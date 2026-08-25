import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google"
import { COMPANY } from "@/lib/brands"
import { CartProvider } from "@/components/shop/cart-provider"
import { RegionProvider } from "@/components/shop/region-provider"
import { PreferencesProvider } from "@/components/shop/preferences-provider"
import { getPreferences } from "@/lib/i18n/server"
import { LOCALE_META } from "@/lib/i18n/dictionaries"
import "./globals.css"

// The VARIABLE cut, not four static instances.
//
// Fraunces was being loaded as fixed weights, which kills its optical-size
// axis: `font-optical-sizing: auto` in globals.css had nothing to act on, so
// the 64px display line was set in Fraunces' 14px text cut blown up — thick
// hairlines, wide sidebearings, loose default tracking. That is the exact
// recipe for "chunky" rather than "elegant" on the largest type on the site.
//
// SOFT is also the one lever that delivers a warm, subtly playful serif without
// a single childish shape, and WONK holds back the quirky swash forms. Asking
// for the axes gives wght 100–900 too, so every existing font-medium /
// font-semibold keeps working unchanged.
const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
  variable: "--font-fraunces",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
})

export const metadata: Metadata = {
  // Company first, brands beneath it. The description is deliberately a plain
  // statement of structure rather than positioning copy: the client has not
  // supplied a company line yet, and writing one on their behalf would be
  // inventing brand information.
  title: {
    default: COMPANY.name,
    template: `%s — ${COMPANY.name}`,
  },
  // CLIENT COPY SLOT. The previous description was invented product copy written
  // for a placeholder brand ("beautifully made bottles, lunch boxes, mugs…");
  // under a real company name that would read as a claim about their business,
  // so it is omitted rather than re-authored. Fill it in once the client
  // supplies a company line, and mirror it into `company.lead`.
  openGraph: {
    title: COMPANY.name,
    type: "website",
    // No image: an OG card built from placeholder product photography would
    // become the company's link preview everywhere it is shared.
  },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#22306b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Language, currency and delivery region all come from cookies, so the first
  // paint is already in the visitor's language and currency and the providers
  // below start from exactly what the server rendered — no flash, no mismatch.
  const prefs = await getPreferences()

  return (
    <html
      lang={LOCALE_META[prefs.locale].htmlLang}
      className={`bg-background ${fraunces.variable} ${jakarta.variable}`}
    >
      <body className="font-sans antialiased">
        <PreferencesProvider initial={{ locale: prefs.locale, currency: prefs.currency }}>
          <RegionProvider initialRegionId={prefs.regionId}>
            <CartProvider>{children}</CartProvider>
          </RegionProvider>
        </PreferencesProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
