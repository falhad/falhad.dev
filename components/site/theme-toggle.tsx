"use client"
import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

/** Same key as the home page, so the choice holds across the site. */
const THEME_KEY = "s-theme"

/** Switches the content pages between dark and light. The root element holds the state. */
export function ThemeToggle({ labels = ["Switch to light theme", "Switch to dark theme"] }: { labels?: [string, string] }) {
  const [dark, setDark] = useState(true)

  useEffect(() => {
    setDark(document.getElementById("p-root")?.dataset.theme !== "light")
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    const root = document.getElementById("p-root")
    if (root) root.dataset.theme = next ? "dark" : "light"
    document.documentElement.style.colorScheme = next ? "dark" : "light"
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light")
    } catch {
      /* storage blocked — the choice holds for this page */
    }
  }

  return (
    <button type="button" className="s-icon-btn" onClick={toggle} aria-label={dark ? labels[0] : labels[1]}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
