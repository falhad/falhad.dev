import { Bricolage_Grotesque, IBM_Plex_Sans_Arabic, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google"

// One place for the fonts: the English and the Arabic root layouts share them.
export const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
export const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-display" })
export const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })
/** The italic serif for the key words in headings. */
export const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-serif" })
/** Arabic text. Only the Arabic layout loads it. */
export const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--font-arabic" })
