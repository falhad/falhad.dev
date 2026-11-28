import type { Metadata, Viewport } from "next"
import "../globals.css"
import type React from "react"
import { Toaster } from "@/components/ui/toaster"
import { JsonLd } from "@/components/seo/json-ld"
import { Analytics, GoogleTagHead } from "@/components/site/analytics"
import { baseMetadata, LANGUAGES, siteGraph } from "@/lib/seo"
import { display, inter, mono, serif } from "../fonts"

// The root layout of the English pages. The Arabic pages have their own root
// layout in app/(ar), because <html> needs lang="ar" and dir="rtl" there.
export const metadata: Metadata = {
  ...baseMetadata,
  alternates: { canonical: "/", languages: LANGUAGES },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <GoogleTagHead />
      </head>
      <body className={`${inter.variable} ${display.variable} ${mono.variable} ${serif.variable} font-sans`}>
        <JsonLd data={siteGraph()} />
        {children}
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
