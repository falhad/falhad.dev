import type { Metadata } from "next"
import { JsonLd } from "@/components/seo/json-ld"
import { PageShell } from "@/components/site/page-shell"
import { Cta, Em, LinkRows, PageHero, Row } from "@/components/site/parts"
import { moreProjects, profile } from "@/lib/portfolio-data"
import { breadcrumbLd, pageMetadata, workListLd } from "@/lib/seo"
import { caseStudies, projectFor, routes } from "@/lib/site-content"

const TITLE = "Case Studies — AI, Real-time, Mobile and Blockchain Products"
const ANSWER = `These are the products that ${profile.name} designed and built: AI assistant platforms, industrial systems for oil and gas in Oman, mobile apps, a cryptocurrency exchange and a blockchain platform. Each case study says what the need was, what he built, and with which tools.`

export const metadata: Metadata = pageMetadata({ title: TITLE, description: ANSWER, path: routes.work })

export default function WorkIndex() {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Work", path: routes.work },
  ]
  return (
    <PageShell current="work">
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={workListLd()} />
      <PageHero trail={[{ name: "Home", path: "/" }, { name: "Work" }]} title={<Em text="Products I built and *shipped.*" />} answer={ANSWER} />
      <Row index={1} title="Case studies">
        <LinkRows
          label="Case studies"
          rows={caseStudies.map((s) => {
            const p = projectFor(s)
            return { href: routes.study(s.slug), name: p.name, note: s.headline, meta: `${s.sector} · ${s.role}`, color: p.color }
          })}
        />
      </Row>
      <Row index={2} title="Earlier projects">
        <ul className="p-blocks">
          {moreProjects.map((m) => (
            <li key={m.name}>
              <span className="p-n">{m.date}</span>
              <h3>{m.name}</h3>
              <p>{m.description}</p>
            </li>
          ))}
        </ul>
      </Row>
      <Cta />
    </PageShell>
  )
}
