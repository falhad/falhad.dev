import type { Metadata } from "next"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Cta, Em, LinkRows, PageHero, Row } from "@/components/site/parts"
import { listPosts, readingMinutes } from "@/lib/blog-store"
import { profile } from "@/lib/portfolio-data"
import { abs, breadcrumbLd, pageMetadata } from "@/lib/seo"
import { routes } from "@/lib/site-content"

export const dynamic = "force-dynamic"

const TITLE = "Blog: AI Agents, RAG, Rust and Real-time Systems"
const ANSWER = `Short, practical notes from ${profile.name} on AI agents, retrieval-augmented generation (RAG), Rust and real-time systems: what changed, why it matters, and what he learned building real products.`

export async function generateMetadata(): Promise<Metadata> {
  const posts = await listPosts()
  const base = pageMetadata({ title: TITLE, description: ANSWER, path: routes.blog })
  return {
    ...base,
    alternates: { ...base.alternates, types: { "application/rss+xml": `${routes.blog}/rss.xml` } },
    // An empty list is a thin page. Search engines should wait until there are posts.
    robots: posts.length === 0 ? { index: false, follow: true } : undefined,
  }
}

export default async function BlogIndex() {
  const posts = await listPosts()
  const trail = [
    { name: "Home", path: "/" },
    { name: "Blog", path: routes.blog },
  ]
  return (
    <PageShell current="blog">
      <JsonLd data={breadcrumbLd(trail)} />
      {posts.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "farh.ad blog",
            url: abs(routes.blog),
            blogPost: posts.slice(0, 20).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: abs(routes.post(p.slug)), datePublished: p.publishedAt })),
          }}
        />
      )}
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Blog" }]} title={<Em text="Notes from *building.*" />} answer={ANSWER} />
      <Row index={1} title="Latest posts">
        {posts.length === 0 ? (
          <p className="s-p">The first posts are on their way.</p>
        ) : (
          <LinkRows
            label="Posts"
            rows={posts.map((p) => ({
              href: routes.post(p.slug),
              name: p.title,
              note: p.excerpt,
              meta: `${new Date(p.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${readingMinutes(p.bodyMarkdown)} min read`,
            }))}
          />
        )}
      </Row>
      <Cta />
    </PageShell>
  )
}
