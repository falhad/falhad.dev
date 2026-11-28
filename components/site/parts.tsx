import Link from "next/link"
import type React from "react"
import { ArrowUpRight, Mail } from "lucide-react"
import { profile } from "@/lib/portfolio-data"
import type { Block, Faq } from "@/lib/site-content"

const pad = (n: number) => String(n).padStart(2, "0")

/** Sets `*word*` in the italic serif, like the headings of the home page. */
export function Em({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith("*") ? (
          <em key={i} className="s-em">
            {part.slice(1, -1)}
          </em>
        ) : (
          part
        ),
      )}
    </>
  )
}

export function Crumbs({ trail }: { trail: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="s-eyebrow p-crumbs">
      <ol>
        {trail.map((t, i) => (
          <li key={t.name} aria-current={i === trail.length - 1 ? "page" : undefined}>
            {t.path ? <Link href={t.path}>{t.name}</Link> : t.name}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** The top of a page: where you are, the heading, and the direct answer. */
export function PageHero({
  trail,
  title,
  answer,
  children,
}: {
  trail: { name: string; path?: string }[]
  title: React.ReactNode
  answer: string
  children?: React.ReactNode
}) {
  return (
    <header className="p-hero">
      <Crumbs trail={trail} />
      <h1 className="p-h1">{title}</h1>
      <p className="p-answer">{answer}</p>
      {children && <div className="s-actions">{children}</div>}
    </header>
  )
}

/** One part of a page: a label on the side, the content next to it. */
export function Row({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <section className="p-row">
      <header>
        <p className="s-eyebrow">
          <span>{pad(index)}</span>
        </p>
        <h2 className="p-h2">{title}</h2>
      </header>
      <div className="p-row-body">{children}</div>
    </section>
  )
}

export function Blocks({ items, numbered }: { items: Block[]; numbered?: boolean }) {
  return (
    <ol className="p-blocks" data-numbered={numbered || undefined}>
      {items.map((b, i) => (
        <li key={b.title}>
          {numbered && <span className="p-n">{pad(i + 1)}</span>}
          <h3>{b.title}</h3>
          <p>{b.text}</p>
        </li>
      ))}
    </ol>
  )
}

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="p-checks">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="p-tags">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="p-faq">
      {faqs.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>
            <h3>{f.q}</h3>
            <i aria-hidden />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export type LinkRow = { href: string; name: string; note: string; meta?: string; color?: string }

/** Large link rows: the lists of products and services. */
export function LinkRows({ rows, label }: { rows: LinkRow[]; label?: string }) {
  return (
    <ul className="p-links" aria-label={label}>
      {rows.map((r, i) => (
        <li key={r.href} style={r.color ? ({ "--row": r.color } as React.CSSProperties) : undefined}>
          <Link href={r.href}>
            <span className="p-n">{pad(i + 1)}</span>
            <strong>{r.name}</strong>
            <span className="p-links-note">{r.note}</span>
            {r.meta && <span className="p-links-meta">{r.meta}</span>}
            <ArrowUpRight size={22} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The end of a page: one clear next step. */
export function Cta({
  title = "Let’s build *something.*",
  lead = "Tell me about the problem you want to solve. The first step is a short call and a written scope.",
  mail = "Send an email",
}: {
  title?: string
  lead?: string
  mail?: string
}) {
  return (
    <section className="p-cta">
      <h2 className="p-cta-h">
        <Em text={title} />
      </h2>
      <p className="s-lead">{lead}</p>
      <p className="p-cta-mail">
        <a href={`mailto:${profile.email}`} dir="ltr">
          {profile.email}
        </a>
      </p>
      <div className="s-actions">
        <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-lg">
          <Mail size={16} /> {mail}
        </a>
        <a href={`tel:${profile.phoneTel}`} className="s-btn s-btn-lg" dir="ltr">
          {profile.phoneDisplay}
        </a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-lg">
          LinkedIn <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  )
}
