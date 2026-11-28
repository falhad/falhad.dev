import { ImageResponse } from "next/og"
import { profile } from "@/lib/portfolio-data"
import { OG_IMAGE } from "@/lib/seo"

// The social preview card (og:image and twitter:image) of every page.
// It is a route with a fixed URL, so each page can name it in its metadata.
export const dynamic = "force-static"

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "radial-gradient(120% 100% at 50% 20%, #191512, #0c0906 72%)",
          color: "#f5efe6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 2, color: "#C29B6B", textTransform: "uppercase" }}>
          farh.ad
        </div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, marginTop: 24, lineHeight: 1.05 }}>
          {profile.name}
        </div>
        <div style={{ display: "flex", fontSize: 44, color: "#b7ab97", marginTop: 20 }}>
          {profile.title}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#8a8172", marginTop: 40, maxWidth: 900 }}>
          {profile.years} years · AI/LLM · Rust · Next.js · Blockchain · Oil &amp; Gas systems
        </div>
      </div>
    ),
    { width: OG_IMAGE.width, height: OG_IMAGE.height },
  )
}
