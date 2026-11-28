import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Checks, Cta, LinkRows, PageHero, Row, Tags } from "@/components/site/parts"
import { hostLabel } from "@/components/showcase/logic"
import { profile } from "@/lib/portfolio-data"
import { breadcrumbLd, caseStudyLd, pageMetadata } from "@/lib/seo"
import { caseStudies, projectFor, routes, services } from "@/lib/site-content"

type Props = { params: Promise<{ slug: string }> }

// Only the case studies in the content file exist. Any other slug is a 404.
export const dynamicParams = false
export function generateStaticParams() {
  return caseStudies.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const study = caseStudies.find((s) => s.slug === slug)
  if (!study) return {}
  const p = projectFor(study)
  return pageMetadata({ title: `${p.name} — ${study.headline}`, description: study.summary, path: routes.study(slug) })
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  const at = caseStudies.findIndex((s) => s.slug === slug)
  if (at < 0) notFound()
  const study = caseStudies[at]
  const p = projectFor(study)
  const prev = caseStudies[(at - 1 + caseStudies.length) % caseStudies.length]
  const next = caseStudies[(at + 1) % caseStudies.length]
  const related = services.filter((s) => s.proof.includes(study.slug))
  const trail = [
    { name: "Home", path: "/" },
    { name: "Work", path: routes.work },
    { name: p.name, path: routes.study(slug) },
  ]
  const status = p.links.demo ? null : p.offline ? "Not online now" : "Not public"

  let n = 0
  return (
    <PageShell current="work" color={p.color}>
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={caseStudyLd(study)} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Work", path: routes.work }, { name: p.name }]} title={p.name} answer={study.summary}>
        {p.links.demo && (
          <a href={p.links.demo} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-solid s-btn-lg">
            Visit {hostLabel(p.links.demo)} <ArrowUpRight size={16} />
          </a>
        )}
        <a href={`mailto:${profile.email}`} className="s-btn s-btn-lg">
          Build something like this
        </a>
      </PageHero>

      <dl className="p-facts">
        <div>
          <dt>Role</dt>
          <dd>{study.role}</dd>
        </div>
        <div>
          <dt>Sector</dt>
          <dd>{study.sector}</dd>
        </div>
        {study.period && (
          <div>
            <dt>Period</dt>
            <dd>{study.period}</dd>
          </div>
        )}
        {study.place && (
          <div>
            <dt>Place</dt>
            <dd>{study.place}</dd>
          </div>
        )}
        <div>
          <dt>Live</dt>
          <dd>
            {p.links.demo ? (
              <a href={p.links.demo} target="_blank" rel="noopener noreferrer" className="s-link">
                {hostLabel(p.links.demo)} <ArrowUpRight size={15} />
              </a>
            ) : (
              <span className="s-muted">{status}</span>
            )}
          </dd>
        </div>
      </dl>

      {p.image && (
        <Row index={++n} title="The product">
          <figure className="p-shot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={`Screen of ${p.name}: ${p.tagline}`} loading="lazy" decoding="async" />
          </figure>
        </Row>
      )}
      <Row index={++n} title="The need">
        <p className="s-p">{study.need}</p>
      </Row>
      <Row index={++n} title="What I built">
        <Checks items={study.built} />
      </Row>
      <Row index={++n} title="Stack">
        <Tags items={p.technologies} />
      </Row>
      {study.results.length > 0 && (
        <Row index={++n} title="Result">
          <Checks items={study.results} />
        </Row>
      )}
      {related.length > 0 && (
        <Row index={++n} title="Related service">
          <LinkRows rows={related.map((s) => ({ href: routes.service(s.slug), name: s.name, note: s.deliver.map((d) => d.title).slice(0, 3).join(" · ") }))} />
        </Row>
      )}

      <nav className="p-next" aria-label="More case studies">
        <Link href={routes.study(prev.slug)}>
          <span>Previous</span>
          <strong>{prev.project}</strong>
        </Link>
        <Link href={routes.study(next.slug)}>
          <span>Next</span>
          <strong>{next.project}</strong>
        </Link>
      </nav>
      <Cta />
    </PageShell>
  )
}
