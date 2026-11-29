// Images of blog posts. contentflow keeps the files; this route hands them to the public.
import { MEDIA_FILE_RE } from "@/lib/blog-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params
  if (!MEDIA_FILE_RE.test(file) || file.includes("..")) return new Response("Not found", { status: 404 })
  const base = (process.env.CONTENTFLOW_ENGINE_URL || "http://127.0.0.1:18700").replace(/\/$/, "")
  const upstream = await fetch(`${base}/media/${file}`, { cache: "no-store" }).catch(() => null)
  if (!upstream || !upstream.ok) return new Response("Not found", { status: 404 })
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
