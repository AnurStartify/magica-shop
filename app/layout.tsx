import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google"
import { CartProvider } from "@/components/shop/cart-provider"
import { RegionProvider } from "@/components/shop/region-provider"
import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
})

export const metadata: Metadata = {
  title: "MAGICA — Everyday Magic for Home & Life",
  description:
    "MAGICA is a premium themed home & lifestyle store. Beautifully made bottles, lunch boxes, mugs and gifts — with delivery priced honestly and cash on delivery at every step.",
  generator: "v0.app",
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`bg-background ${fraunces.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased">
        <RegionProvider>
          <CartProvider>{children}</CartProvider>
        </RegionProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
