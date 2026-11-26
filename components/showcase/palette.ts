// The colour of the page. Outside Work the page uses its own signal colour.
// Inside Work each product brings its own colour: the links, the light behind
// the device and the smoke in the background all follow it.
import { showcaseProjects } from "./order"

export const BASE_ACCENT = { dark: "#ff5a1f", light: "#e8420a" } as const
/** The second colour of the background smoke. It gives the accent something to play against. */
export const DEEP = { dark: "#3a2bff", light: "#8f86ff" } as const

/** Darkens a #rrggbb colour, so it keeps contrast on a light page. */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.round(v * k).toString(16).padStart(2, "0")
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`
}

export function accentFor(section: string, step: number, dark: boolean): string {
  if (section === "work") {
    const c = showcaseProjects[step]?.color
    if (c && /^#[0-9a-f]{6}$/i.test(c)) return dark ? c : shade(c, 0.62)
  }
  return dark ? BASE_ACCENT.dark : BASE_ACCENT.light
}

/** "#rrggbb" → [r, g, b] in 0..1. */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
