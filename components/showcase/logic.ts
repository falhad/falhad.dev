// Pure helpers for the showcase page. No imports: the test runner loads this
// file directly, and both the HTML and the 3D stage share these rules.

export type DeviceKind = "laptop" | "phone"

/** Products that are mobile apps first — they show on the phone. */
export const PHONE_PROJECTS: readonly string[] = ["QMenu", "Sipan", "Biratex"]

export function deviceFor(projectName: string): DeviceKind {
  return PHONE_PROJECTS.includes(projectName) ? "phone" : "laptop"
}

/**
 * Puts the laptop products first and the phone products last, each group in its
 * own order. The Work section then swaps the device once, not back and forth.
 */
export function orderForShowcase<T extends { name: string }>(list: readonly T[]): T[] {
  return [...list.filter((p) => deviceFor(p.name) === "laptop"), ...list.filter((p) => deviceFor(p.name) === "phone")]
}

/** Maps 0..1 scroll progress through the Work section to a product index. */
export function stepFromProgress(progress: number, count: number): number {
  if (!(count > 0) || !Number.isFinite(progress)) return 0
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)))
}

const MUSCAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Muscat",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/** Local time in Muscat as "13:02". */
export function muscatTime(d: Date): string {
  return MUSCAT.format(d)
}

/** "14+" → { num: 14, suffix: "+" }; a value with no number keeps it all as suffix. */
export function parseStat(value: string): { num: number | null; suffix: string } {
  const m = /^(\d+)(.*)$/.exec(value.trim())
  return m ? { num: Number(m[1]), suffix: m[2] } : { num: null, suffix: value.trim() }
}

export function hostLabel(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
}

/** What the devices do while a given section is in view. */
export type StageMode = "hero" | "work" | "away" | "end"

export function stageModeFor(sectionId: string): StageMode {
  if (sectionId === "top") return "hero"
  if (sectionId === "work") return "work"
  if (sectionId === "contact") return "end"
  return "away"
}

export const INTRO_KEY = "s-intro"
/**
 * Runs before the first paint. A visitor who saw the intro in this tab does
 * not see it again: the mark on <html> hides it with CSS before React loads.
 */
export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_KEY}"))document.documentElement.dataset.sSeen="1"}catch(e){}`
