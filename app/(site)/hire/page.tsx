import type { Metadata } from "next"
import Link from "next/link"
import { FileText, Mail } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Blocks, Cta, Em, FaqList, LinkRows, PageHero, Row, Tags } from "@/components/site/parts"
import { coreSkills, experiences, profile, skills } from "@/lib/portfolio-data"
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo"
import { engagement, hire, routes, services } from "@/lib/site-content"

export const metadata: Metadata = pageMetadata({ title: hire.metaTitle, description: hire.metaDescription, path: routes.hire })

export default function HirePage() {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Hire", path: routes.hire },
  ]
  const tools = [...coreSkills, ...skills.flatMap((s) => s.items).filter((x) => !coreSkills.includes(x))].slice(0, 28)
  return (
    <PageShell current="hire">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={faqLd(hire.faqs)} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Hire" }]} title={<Em text={hire.title} />} answer={hire.answer}>
        <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-lg">
          <Mail size={16} /> Send an email
        </a>
        <Link href="/resume" className="s-btn s-btn-lg">
          <FileText size={16} /> Read the resume
        </Link>
      </PageHero>
      <dl className="p-facts">
        <div>
          <dt>Location</dt>
          <dd>{profile.location}</dd>
        </div>
        <div>
          <dt>Experience</dt>
          <dd>{profile.years} years</dd>
        </div>
        <div>
          <dt>Open to</dt>
          <dd>Contract projects · Senior roles</dd>
        </div>
        <div>
          <dt>Works</dt>
          <dd>On site in Muscat · Remote worldwide</dd>
        </div>
        <div>
          <dt>Languages</dt>
          <dd>English · Persian</dd>
        </div>
      </dl>
      <Row index={1} title="Why Farhad">
        <Blocks items={hire.reasons} />
      </Row>
      <Row index={2} title="Ways to work together">
        <Blocks items={engagement} />
      </Row>
      <Row index={3} title="What I do">
        <LinkRows
          rows={[
            ...services.map((s) => ({ href: routes.service(s.slug), name: s.name, note: s.deliver.map((d) => d.title).slice(0, 3).join(" · ") })),
            { href: routes.work, name: "Case studies", note: "The products behind the claims: what the need was and what I built." },
          ]}
        />
      </Row>
      <Row index={4} title="Experience">
        <ol className="p-blocks">
          {experiences.slice(0, 4).map((e) => (
            <li key={e.company}>
              <span className="p-n">{e.when ?? e.date}</span>
              <h3>{e.company}</h3>
              <p>
                {e.position}
                {e.location ? ` · ${e.location}` : ""}
              </p>
            </li>
          ))}
        </ol>
      </Row>
      <Row index={5} title="Tools">
        <Tags items={tools} />
      </Row>
      <Row index={6} title="Questions">
        <FaqList faqs={hire.faqs} />
      </Row>
      <Cta />
    </PageShell>
  )
}
