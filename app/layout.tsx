import type { Metadata, Viewport } from "next"
import { Inter, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import type React from "react"
import { Toaster } from "@/components/ui/toaster"
import { profile, skills } from "@/lib/portfolio-data"
import { PersonJsonLd } from "@/components/seo/json-ld"

const GA_ID = "G-43M19ZHY3K"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-display" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

const SITE_URL = profile.website // https://farh.ad
const DESCRIPTION =
  "Farhad Navayazdan is a Senior Software Engineer in Muscat, Oman, with 12+ years building AI/LLM and RAG systems, real-time monitoring platforms, blockchain, and full-stack web & mobile apps for oil & gas and beyond."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Farhad Navayazdan — Senior Software Engineer in Muscat, Oman | AI, LLM & RAG",
    template: "%s — Farhad Navayazdan",
  },
  description: DESCRIPTION,
  applicationName: "farh.ad",
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  publisher: profile.name,
  generator: "Next.js",
  keywords: [
    "Farhad Navayazdan",
    "falhad",
    // High-intent search phrases the site targets.
    "Software Developer Oman",
    "Software Developer Muscat",
    "Software Engineer Oman",
    "Software Engineer Muscat",
    "AI Software Developer",
    "AI Engineer Oman",
    "LLM Developer",
    "RAG Developer",
    "LLM RAG Software",
    "Software Developer",
    "Software Engineer",
    "Full Stack Developer",
    "Senior Software Engineer",
    "Rust Developer",
    "Next.js Developer",
    "Kotlin Developer",
    "Blockchain Developer",
    "Oil & Gas software",
    "Muscat",
    "Oman",
    ...skills.flatMap((s) => s.items),
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "farh.ad",
    title: "Farhad Navayazdan — Senior Software Engineer in Muscat, Oman",
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Farhad Navayazdan — Senior Software Engineer in Muscat, Oman",
    description: DESCRIPTION,
    creator: "@falhad",
  },
  category: "technology",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${display.variable} ${mono.variable} font-sans`}>
        <PersonJsonLd />
        {children}
        <Toaster />
        {/* Google Analytics 4 — loaded after the page is interactive so it never
            competes with the WebGL scene for first paint. */}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
        </Script>
      </body>
    </html>
  )
}
