import type { MetadataRoute } from "next"
import { profile } from "@/lib/portfolio-data"

// The crawlers of the AI assistants. They are named here so the intent is
// clear: this site wants them to read it. See /llms.txt.
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bingbot",
]

// Compiles to /robots.txt. All crawlers may read all pages.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_BOTS, allow: "/" },
    ],
    sitemap: `${profile.website}/sitemap.xml`,
    host: profile.website,
  }
}
