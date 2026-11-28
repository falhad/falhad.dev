import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Mail } from "lucide-react"
import Link from "next/link"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Blocks, Checks, Cta, Em, FaqList, LinkRows, PageHero, Row, Tags } from "@/components/site/parts"
import { profile } from "@/lib/portfolio-data"
import { breadcrumbLd, faqLd, pageMetadata, serviceLd } from "@/lib/seo"
import { caseStudies, engagement, process, projectFor, routes, serviceBySlug, services } from "@/lib/site-content"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = serviceBySlug(slug)
  if (!s) return {}
  return pageMetadata({ title: s.metaTitle, description: s.metaDescription, path: routes.service(slug) })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const s = serviceBySlug(slug)
  if (!s) notFound()
  const trail = [
    { name: "Home", path: "/" },
    { name: "Services", path: routes.services },
    { name: s.name, path: routes.service(slug) },
  ]
  const proof = s.proof.map((p) => caseStudies.find((c) => c.slug === p)).filter((c) => c !== undefined)

  return (
    <PageShell current="services">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={serviceLd(s)} />
      <JsonLd data={faqLd(s.faqs)} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Services", path: routes.services }, { name: s.name }]} title={<Em text={s.title} />} answer={s.answer}>
        <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-lg">
          <Mail size={16} /> Start a project
        </a>
        <Link href={routes.work} className="s-btn s-btn-lg">
          See the case studies
        </Link>
      </PageHero>
      <Row index={1} title="Who this is for">
        <Checks items={s.audience} />
      </Row>
      <Row index={2} title="What you get">
        <Blocks items={s.deliver} />
      </Row>
      <Row index={3} title="Proof">
        <LinkRows
          label="Case studies"
          rows={proof.map((c) => {
            const p = projectFor(c)
            return { href: routes.study(c.slug), name: p.name, note: c.headline, meta: c.sector, color: p.color }
          })}
        />
      </Row>
      <Row index={4} title="How I work">
        <Blocks items={process} numbered />
      </Row>
      <Row index={5} title="Ways to work together">
        <Blocks items={engagement} />
      </Row>
      <Row index={6} title="Tools">
        <Tags items={s.stack} />
      </Row>
      <Row index={7} title="Questions">
        <FaqList faqs={s.faqs} />
      </Row>
      <Cta />
    </PageShell>
  )
}
