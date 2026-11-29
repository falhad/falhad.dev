import { listPosts } from "@/lib/blog-store"
import { abs } from "@/lib/seo"
import { routes } from "@/lib/site-content"

export const dynamic = "force-dynamic"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export async function GET() {
  const posts = (await listPosts()).slice(0, 30)
  const items = posts
    .map((p) => {
      const url = abs(routes.post(p.slug))
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description>${p.tags.map((t) => `<category>${esc(t)}</category>`).join("")}</item>`
    })
    .join("")
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>farh.ad blog</title><link>${abs(routes.blog)}</link><description>Notes on AI agents, RAG, Rust and real-time systems.</description><language>en</language><atom:link href="${abs(`${routes.blog}/rss.xml`)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900" } })
}
