import type { Metadata } from "next"
import Link from "next/link"
import SmoothScrollProvider from "@/components/scroll/smooth-scroll-provider"
import Cursor from "@/components/motion/cursor"
import Hero from "@/components/hero"
import Desktop from "@/components/os/desktop"
import RetroIntro from "@/components/retro/retro-intro"
import ModelPreload from "@/components/three/model-preload"
import SoundToggle from "@/components/ui/sound-toggle"

// The original portfolio, kept alive at /old. The product showcase at "/" is the
// canonical page, so this one stays out of search results.
export const metadata: Metadata = {
  title: "Old website",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
}

export default function OldHome() {
  return (
    <SmoothScrollProvider>
      {/* Warm the 3D models into cache during the retro intro, so the desk is
          ready the instant the visitor fast-forwards to the present. */}
      <ModelPreload />
      <Cursor />
      <main className="relative z-10 text-foreground">
        <Hero />
        <Desktop />
      </main>
      <RetroIntro />
      <SoundToggle />
      <Link
        href="/"
        className="fixed left-4 top-4 z-[60] rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-black/60"
      >
        ← Back to the new site
      </Link>
    </SmoothScrollProvider>
  )
}
