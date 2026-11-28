import type { Metadata, Viewport } from "next"
import "../globals.css"
import type React from "react"
import { JsonLd } from "@/components/seo/json-ld"
import { Analytics, GoogleTagHead } from "@/components/site/analytics"
import { baseMetadata, LANGUAGES, siteGraph } from "@/lib/seo"
import { ar } from "@/lib/site-content-ar"
import { arabic, display, inter, mono } from "../fonts"

// The root layout of the Arabic pages: <html> is Arabic and right-to-left.
export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: ar.metaTitle },
  description: ar.metaDescription,
  alternates: { canonical: "/ar", languages: LANGUAGES },
  openGraph: { ...baseMetadata.openGraph, title: ar.metaTitle, description: ar.metaDescription, url: "/ar", locale: "ar_OM", alternateLocale: "en_US" },
  twitter: { ...baseMetadata.twitter, title: ar.metaTitle, description: ar.metaDescription },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
}

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <GoogleTagHead />
      </head>
      <body className={`${inter.variable} ${display.variable} ${mono.variable} ${arabic.variable}`}>
        <JsonLd data={siteGraph()} />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
