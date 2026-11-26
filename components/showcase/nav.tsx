"use client"
import { FileText, Moon, Sun } from "lucide-react"
import { profile } from "@/lib/portfolio-data"
import { setStage, useStage } from "./store"

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
]

export const THEME_KEY = "s-theme"

export function Nav() {
  const section = useStage((s) => s.section)
  const dark = useStage((s) => s.dark)

  const toggle = () => {
    const next = !dark
    setStage({ dark: next })
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light")
    } catch {
      /* storage blocked — the choice holds for this visit */
    }
  }

  return (
    <>
    <span className="s-progress" aria-hidden />
    <header className="s-nav">
      <a href="#top" className="s-brand" aria-label={`${profile.name} — back to top`}>
        <b aria-hidden>
          {profile.name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </b>
        <span>{profile.name}</span>
      </a>
      <nav aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} aria-current={section === l.id ? "true" : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="s-nav-actions">
        <button type="button" className="s-icon-btn" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-sm">
          <FileText size={14} /> Resume
        </a>
      </div>
    </header>
    </>
  )
}
