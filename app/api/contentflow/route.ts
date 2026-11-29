// Receives posts from contentflow (https://farh.ad/api/contentflow).
// Contract: see contentflow/README.md. The request is signed with HMAC-SHA256.

import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { MEDIA_FILE_RE, SLUG_RE, savePost, type BlogPost } from "@/lib/blog-store"
import { verifyContentflow } from "@/lib/contentflow-verify"
import { abs } from "@/lib/seo"
import { routes } from "@/lib/site-content"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BODY = 400_000

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")

export async function POST(req: Request) {
  const secret = process.env.CONTENTFLOW_WEBHOOK_SECRET || ""
  if (!secret) return NextResponse.json({ error: "receiver is not configured" }, { status: 503 })

  const raw = await req.text()
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "payload too large" }, { status: 413 })
  const ok = verifyContentflow({
    secret,
    timestamp: req.headers.get("x-contentflow-timestamp"),
    signature: req.headers.get("x-contentflow-signature"),
    rawBody: raw,
  })
  if (!ok) return NextResponse.json({ error: "bad signature" }, { status: 401 })

  let body: any
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 })
  }

  if (body.event === "ping") return NextResponse.json({ ok: true })
  if (body.event !== "post.published") return NextResponse.json({ error: "unsupported event" }, { status: 400 })

  const p = body.post ?? {}
  const slug = str(p.slug, 100)
  const title = str(p.title, 200)
  const bodyMarkdown = str(p.body_markdown, 100_000)
  if (!SLUG_RE.test(slug) || !title || !bodyMarkdown) return NextResponse.json({ error: "post needs a valid slug, title and body_markdown" }, { status: 400 })

  // Only the file name of the image is kept. The site serves it through /blog-media/<file>.
  let image: BlogPost["image"] = null
  if (p.image && typeof p.image.url === "string") {
    const file = p.image.url.split("?")[0].split("/").pop() ?? ""
    if (MEDIA_FILE_RE.test(file)) image = { file, alt: str(p.image.alt, 200) }
  }

  const post: BlogPost = {
    id: str(p.id, 80) || slug,
    slug,
    title,
    excerpt: str(p.excerpt, 400),
    bodyMarkdown,
    tags: Array.isArray(p.tags) ? p.tags.map((t: unknown) => str(t, 40).toLowerCase()).filter(Boolean).slice(0, 8) : [],
    sources: Array.isArray(p.sources)
      ? p.sources
          .map((s: any) => ({ title: str(s?.title, 200), url: str(s?.url, 500) }))
          .filter((s: { title: string; url: string }) => /^https?:\/\//.test(s.url))
          .slice(0, 12)
      : [],
    image,
    publishedAt: typeof p.published_at === "string" && !Number.isNaN(Date.parse(p.published_at)) ? new Date(p.published_at).toISOString() : new Date().toISOString(),
  }

  await savePost(post)
  revalidatePath(routes.blog)
  revalidatePath(routes.post(slug))
  revalidatePath("/sitemap.xml")
  revalidatePath("/blog/rss.xml")
  return NextResponse.json({ ok: true, url: abs(routes.post(slug)) })
}
