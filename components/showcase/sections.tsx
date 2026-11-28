"use client"
import { useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Check, Copy, FileText, Github, Linkedin, Mail, Phone } from "lucide-react"
import Reveal from "@/components/scroll/reveal"
import Magnetic from "@/components/motion/magnetic"
import {
  awards, certifications, coreSkills, education, experiences, languages, moreProjects, profile, projects, skills, stats,
} from "@/lib/portfolio-data"
import { LinkRows } from "@/components/site/parts"
import { routes, services, studyForProject } from "@/lib/site-content"
import { DeviceFrame } from "./device-frame"
import { showcaseProjects } from "./order"
import { SKILL_ICONS } from "./icons"
import { deviceFor, hostLabel } from "./logic"
import { Counter, goToStep, Marquee, MuscatClock, ScrubText, TimelineLine, Words } from "./motion"
import { useStage } from "./store"

const pad = (n: number) => String(n).padStart(2, "0")

function Ext({ href, children, className = "s-link" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}

function Head({ index, eyebrow, title, lead, count }: { index: string; eyebrow: string; title: string; lead?: string; count?: number }) {
  return (
    <header className="s-head">
      <Reveal y={16}>
        <p className="s-eyebrow s-rule">
          <span>{index}</span> {eyebrow}
          {count !== undefined && <em>({pad(count)})</em>}
        </p>
      </Reveal>
      <Words text={title} className="s-h2" />
      {lead && (
        <Reveal y={16} delay={0.15}>
          <p className="s-lead">{lead}</p>
        </Reveal>
      )}
    </header>
  )
}

/* ─────────────────────────────── hero ─────────────────────────────── */

/** The tagline, with its two key words set in the italic serif. */
function Tagline({ text }: { text: string }) {
  const key = "fast, delightful"
  const at = text.indexOf(key)
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <em className="s-em">{key}</em>
      {text.slice(at + key.length)}
    </>
  )
}

export function Hero() {
  const [first, ...rest] = profile.name.split(" ")
  let n = 0
  return (
    <section id="top" data-sec className="s-sec s-hero">
      {/* The 3D laptop lines up with this box and the 3D phone with the small box in it. The CSS laptop shows until they are ready. */}
      <div className="s-anchor" data-stage="hero" aria-hidden>
        <DeviceFrame project={showcaseProjects[0]} kind="laptop" className="s-placeholder" />
        <div className="s-anchor-phone" data-stage="hero-phone" />
      </div>
      <p className="s-eyebrow s-hero-eyebrow" data-rise>
        <i className="s-dot" aria-hidden /> Open to projects and roles <span aria-hidden>/</span> {profile.location}
        <MuscatClock />
      </p>
      <div className="s-hero-name">
        {/* The name is white with a "difference" blend: it turns dark where it crosses the bright cards. */}
        <h1 className="s-h1" aria-label={profile.name}>
          {[first, rest.join(" ")].map((line) => (
            <span key={line} className="s-line" aria-hidden>
              {[...line].map((ch, i) => (
                <span key={i} style={{ "--i": n++ } as React.CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>
      <div className="s-hero-foot">
        <p className="s-sub" data-rise>
          <b>{profile.title}.</b> <Tagline text={profile.tagline} />
        </p>
        <div className="s-actions" data-rise>
          <Magnetic strength={0.3}>
            <a href="#work" className="s-btn s-btn-solid s-btn-lg">
              See my work <ArrowDown size={16} />
            </a>
          </Magnetic>
          <Magnetic strength={0.3}>
            <a href="#contact" className="s-btn s-btn-lg">
              Get in touch
            </a>
          </Magnetic>
        </div>
      </div>
      <dl className="s-hero-meta" data-rise>
        <div>
          <dt>Role</dt>
          <dd>{profile.title}</dd>
        </div>
        {stats.slice(0, 2).map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
        <div>
          <dt>Focus</dt>
          <dd>AI · Real-time · Mobile</dd>
        </div>
        <a href="#work" className="s-cue">
          Scroll <ArrowDown size={14} />
        </a>
      </dl>
    </section>
  )
}

/* ─────────────────────────────── statement band ─────────────────────────────── */

const FIELDS = ["AI & LLM systems", "Real-time platforms", "Mobile apps", "Blockchain", "Zero to launch"]

/** What Farhad builds, in one moving line. The page scroll pushes it. */
export function Statement() {
  return <Marquee items={FIELDS} />
}

/* ─────────────────────────────── stack strip ─────────────────────────────── */

const STACK = Object.entries(SKILL_ICONS)

/** The stack at a glance: one slow line of the tools that have a logo. */
export function StackStrip() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {STACK.map(([name, icon]) => (
        <li key={name}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={icon.path} />
          </svg>
          {name}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="s-strip" aria-label="Technologies">
      <div className="s-strip-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

/* ─────────────────────────────── work ─────────────────────────────── */

/** The link from a product to its case study page. */
function StudyLink({ name }: { name: string }) {
  const study = studyForProject(name)
  if (!study) return null
  return (
    <Link href={routes.study(study.slug)} className="s-link" aria-label={`${name}: read the case study`}>
      Read the case study <ArrowUpRight size={15} />
    </Link>
  )
}

export function Work() {
  const step = useStage((s) => s.step)
  const mode = useStage((s) => s.mode)
  const live = mode === "live"
  const n = showcaseProjects.length

  return (
    <section id="work" data-sec className="s-sec s-work">
      <Head index="01" eyebrow="Selected work" title="Products I built and *shipped.*" count={n} />
      <div className="s-work-pin">
        <div className="s-work-text">
          {showcaseProjects.map((p, i) => (
            <article key={p.name} data-step={i} data-active={step === i} className="s-project" aria-hidden={live && step !== i}>
              <div className="s-project-body">
                <p className="s-count">
                  <b>{pad(i + 1)}</b> / {pad(n)} <span>{p.tagline}</span>
                </p>
                <h3 className="s-h3 s-mask">
                  <span>{p.name}</span>
                </h3>
                <p className="s-p">{p.description}</p>
                <dl className="s-facts">
                  <div>
                    <dt>Stack</dt>
                    <dd>{p.technologies.join(" · ")}</dd>
                  </div>
                  <div>
                    <dt>Live</dt>
                    <dd>
                      {p.links.demo ? (
                        <Ext href={p.links.demo}>
                          {hostLabel(p.links.demo)} <ArrowUpRight size={15} />
                        </Ext>
                      ) : (
                        <span className="s-muted">{p.offline ? "Not online now" : "Not public"}</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Story</dt>
                    <dd>
                      <StudyLink name={p.name} />
                    </dd>
                  </div>
                </dl>
              </div>
              {!live && <DeviceFrame project={p} kind={deviceFor(p.name)} />}
            </article>
          ))}
        </div>

        {live && (
          <>
            {/* The 3D device lines up with this box. */}
            <div className="s-anchor" data-stage="work" aria-hidden>
              {showcaseProjects.map((p, i) => (
                <DeviceFrame key={p.name} project={p} kind={deviceFor(p.name)} className={`s-placeholder ${step === i ? "is-on" : ""}`} />
              ))}
            </div>
            <ol className="s-rail" aria-label="Products">
              {showcaseProjects.map((p, i) => (
                <li key={p.name}>
                  <button type="button" aria-current={step === i} onClick={() => goToStep(i, n)}>
                    <i aria-hidden />
                    <b>{pad(i + 1)}</b>
                    <span>{p.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <Reveal y={24}>
        <details className="s-more">
          <summary>
            More projects <span>{moreProjects.length}</span>
          </summary>
          <ul>
            {moreProjects.map((p) => (
              <li key={p.name}>
                <strong>{p.name}</strong>
                <span className="s-muted">{p.date}</span>
                <p>{p.description}</p>
              </li>
            ))}
          </ul>
        </details>
      </Reveal>
    </section>
  )
}

/* ─────────────────────────────── about ─────────────────────────────── */

export function About() {
  return (
    <section id="about" data-sec className="s-sec">
      <Head index="02" eyebrow="About" title="I turn business needs into software that *ships.*" />
      <div className="s-about">
        <div className="s-about-text">
          <ScrubText text={profile.summary} className="s-p s-p-lg" />
          <div className="s-actions">
            <Ext href={profile.resume} className="s-btn">
              <FileText size={15} /> Resume
            </Ext>
            <Ext href={profile.github} className="s-btn">
              <Github size={15} /> GitHub
            </Ext>
          </div>
        </div>
        <Reveal y={24} delay={0.1} className="s-portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/portrait.jpg" alt={`Portrait of ${profile.name}`} width={640} height={640} loading="lazy" decoding="async" />
        </Reveal>
      </div>
      <Reveal y={24}>
        <dl className="s-stats" style={{ "--n": stats.length } as React.CSSProperties}>
          {stats.map((s) => (
            <div key={s.label}>
              <dd>
                <Counter value={s.value} />
              </dd>
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}

/* ─────────────────────────────── experience ─────────────────────────────── */

const SHORT = 2 // points an older role shows before "more"

export function Experience() {
  return (
    <section id="experience" data-sec className="s-sec">
      <Head index="03" eyebrow="Experience" title="Where I *worked.*" count={experiences.length} />
      <ol className="s-timeline">
        <TimelineLine />
        {experiences.map((e, i) => {
          const open = i === 0
          const shown = open ? e.responsibilities : e.responsibilities.slice(0, SHORT)
          const hidden = open ? [] : e.responsibilities.slice(SHORT)
          return (
            <li key={e.company + e.date} className="s-role" data-current={open}>
              <Reveal y={24} className="s-role-grid">
                <p className="s-role-when">
                  <b>{e.when ?? e.date}</b>
                  {e.location && <span>{e.location}</span>}
                </p>
                <div>
                <h3 className="s-role-title">
                  {e.position} <span>{e.company}</span>
                </h3>
                <p className="s-role-date">{e.date}</p>
                <ul className="s-bullets">
                  {shown.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                {hidden.length > 0 && (
                  <details className="s-role-more">
                    <summary>
                      {hidden.length} more {hidden.length === 1 ? "point" : "points"}
                    </summary>
                    <ul className="s-bullets">
                      {hidden.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </details>
                )}
                </div>
              </Reveal>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/* ─────────────────────────────── skills ─────────────────────────────── */

export function Skills() {
  return (
    <section id="skills" data-sec className="s-sec">
      <Head index="04" eyebrow="Skills" title="The tools I *build* with." />
      {/* The tools used most, each with the products that prove it. */}
      <Reveal y={24}>
        <ol className="s-core" aria-label="Core tools">
          {coreSkills.map((name, i) => {
            const used = projects.filter((p) => p.technologies.includes(name)).map((p) => p.name)
            const icon = SKILL_ICONS[name]
            return (
              <li key={name} className="s-spot">
                <span className="s-core-n">
                  {pad(i + 1)}
                  {icon && (
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d={icon.path} />
                    </svg>
                  )}
                </span>
                <strong>{name}</strong>
                {used.length > 0 && <p>Used in {used.join(", ")}</p>}
              </li>
            )
          })}
        </ol>
      </Reveal>
      <div className="s-skills">
        {skills.map((g, gi) => (
          <Reveal key={g.category} y={24} delay={(gi % 3) * 0.06} className="s-skill-group">
            <h3>{g.category}</h3>
            <ul>
              {g.items.map((name) => {
                const icon = SKILL_ICONS[name]
                return (
                  <li key={name} data-core={coreSkills.includes(name) || undefined}>
                    {icon && (
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path d={icon.path} />
                      </svg>
                    )}
                    {name}
                  </li>
                )
              })}
            </ul>
          </Reveal>
        ))}
      </div>

      <div className="s-creds">
        <Reveal y={24}>
          <h3 className="s-small-h">Education</h3>
          <ul className="s-compact">
            {education.map((e) => (
              <li key={e.degree}>
                <strong>{e.degree}</strong>
                <p>
                  {e.institution}, {e.location} · {e.date}
                </p>
              </li>
            ))}
            <li>
              <strong>Languages</strong>
              <p>{languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(" · ")}</p>
            </li>
          </ul>
        </Reveal>
        <Reveal y={24} delay={0.06}>
          <h3 className="s-small-h">Certifications</h3>
          <ul className="s-compact">
            {certifications.map((c) => (
              <li key={c.name}>
                <strong>
                  <Ext href={c.url}>
                    {c.name} <ArrowUpRight size={14} />
                  </Ext>
                </strong>
                <p>{c.label}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal y={24} delay={0.12}>
          <h3 className="s-small-h">Awards</h3>
          <ul className="s-compact">
            {awards.map((a) => (
              <li key={a.title}>
                <strong>
                  {a.url ? (
                    <Ext href={a.url}>
                      {a.title} <ArrowUpRight size={14} />
                    </Ext>
                  ) : (
                    a.title
                  )}
                </strong>
                {(a.description || a.years) && <p>{[a.description, a.years?.join(", ")].filter(Boolean).join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

/* ─────────────────────────────── services ─────────────────────────────── */

/** What a client can ask for. Each row opens a page with the full answer. */
export function Services() {
  return (
    <section id="services" data-sec className="s-sec s-services">
      <Head index="05" eyebrow="Services" title="How I can *help.*" lead={`${profile.availability}.`} />
      <Reveal y={24}>
        <LinkRows
          label="Services"
          rows={[
            ...services.map((s) => ({
              href: routes.service(s.slug),
              name: s.name,
              note: s.deliver.map((d) => d.title).slice(0, 3).join(" · "),
              meta: "Oman · Remote",
            })),
            { href: routes.hire, name: "Hire me", note: "Contract projects and senior full-time roles.", meta: "Oman · Remote" },
          ]}
        />
      </Reveal>
    </section>
  )
}

/* ─────────────────────────────── contact ─────────────────────────────── */

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked — the mailto link still works */
    }
  }
  return (
    <section id="contact" data-sec className="s-sec s-contact">
      <div className="s-contact-text">
        <Reveal y={24}>
          <p className="s-eyebrow s-rule">
            <span>06</span> Contact
          </p>
        </Reveal>
        <Words text={"Let\u2019s build\n*something.*"} className="s-cta" />
        <Reveal y={16} delay={0.15}>
          <p className="s-lead">Open to contract projects and senior roles: AI and LLM systems, real-time platforms, and products from zero to launch.</p>
        </Reveal>
        <Reveal y={24}>
          <p className="s-mail">
            <a href={`mailto:${profile.email}`} data-cursor="Say hi">
              <span>{profile.email}</span>
            </a>
            <button type="button" className="s-icon-btn" onClick={copy} aria-label="Copy email address">
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
            <span className="s-copied" role="status">
              {copied ? "Copied" : ""}
            </span>
          </p>
          <ul className="s-contact-list">
            <li>
              <Phone size={16} aria-hidden />
              <a href={`tel:${profile.phoneTel}`} className="s-link">
                {profile.phoneDisplay}
              </a>
            </li>
            <li>
              <Linkedin size={16} aria-hidden />
              <Ext href={profile.linkedin}>
                LinkedIn <ArrowUpRight size={14} />
              </Ext>
            </li>
            <li>
              <Github size={16} aria-hidden />
              <Ext href={profile.github}>
                GitHub <ArrowUpRight size={14} />
              </Ext>
            </li>
            <li>
              <FileText size={16} aria-hidden />
              <Ext href={profile.resume}>
                Resume <ArrowUpRight size={14} />
              </Ext>
            </li>
          </ul>
          <div className="s-actions">
            <Magnetic strength={0.25}>
              <a href={`mailto:${profile.email}`} className="s-btn s-btn-solid s-btn-lg">
                <Mail size={16} /> Send an email
              </a>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
