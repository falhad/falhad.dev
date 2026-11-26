import { useEffect, useMemo, useState } from "react"
import * as THREE from "three"
import type { Project } from "@/lib/portfolio-data"
import { hostLabel, type DeviceKind } from "./logic"
import type { ScreenWindow } from "./screen-material"

/** Canvas size of a screen, in the aspect of the device's screen plane. */
const CARD_SIZE: Record<DeviceKind, [number, number]> = {
  laptop: [1600, 1018],
  phone: [760, 1640],
}
/** Height of the browser bar drawn above a web screenshot on the laptop. */
const BAR_H = 96
/** Tallest canvas for a scrolling capture. Stays inside the texture limit of phones (4096). */
const MAX_H = 3400

export function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

export function fonts() {
  const css = getComputedStyle(document.body)
  return {
    display: css.getPropertyValue("--font-display").trim() || "system-ui",
    sans: css.getPropertyValue("--font-sans").trim() || "system-ui",
    mono: css.getPropertyValue("--font-mono").trim() || "ui-monospace, monospace",
  }
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color}00`)
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.globalAlpha = 1
}

/**
 * Draws the cover card for a product that has no screenshot. It uses the
 * product's own colour, and it says why there is no screenshot.
 */
function drawTitleCard(canvas: HTMLCanvasElement, p: Project, kind: DeviceKind, q: number): ScreenWindow {
  const w = Math.round(CARD_SIZE[kind][0] * q)
  const h = Math.round(CARD_SIZE[kind][1] * q)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) return { win: 1, bar: 0, max: 0 }
  const { display, sans, mono } = fonts()
  const laptop = kind === "laptop"
  const u = laptop ? w / 100 : w / 48 // one layout unit

  ctx.fillStyle = "#08080a"
  ctx.fillRect(0, 0, w, h)
  const far = Math.max(w, h)
  glow(ctx, w * 0.92, h * 0.04, far * 0.8, p.color, 0.5)
  glow(ctx, w * 0.02, h * 1.02, far * 0.55, p.color, 0.22)

  // Fine grid, the same idea as the page backdrop.
  const cell = u * (laptop ? 6.25 : 6)
  ctx.strokeStyle = "rgba(255,255,255,0.055)"
  ctx.lineWidth = Math.max(1, u * 0.06)
  ctx.beginPath()
  for (let gx = cell; gx < w; gx += cell) {
    ctx.moveTo(gx, 0)
    ctx.lineTo(gx, h)
  }
  for (let gy = cell; gy < h; gy += cell) {
    ctx.moveTo(0, gy)
    ctx.lineTo(w, gy)
  }
  ctx.stroke()

  const x = u * (laptop ? 7 : 4.5)
  const max = w - x * 2
  ctx.textBaseline = "alphabetic"

  // Top row: the product's mark and what kind of product it is.
  const mark = u * (laptop ? 4.6 : 5.4)
  const top = laptop ? u * 6.5 : u * 11
  ctx.fillStyle = p.color
  ctx.beginPath()
  ctx.roundRect(x, top, mark, mark, mark * 0.26)
  ctx.fill()
  ctx.fillStyle = "#08080a"
  ctx.font = `700 ${mark * 0.6}px ${display}`
  ctx.textAlign = "center"
  ctx.fillText(p.name[0].toUpperCase(), x + mark / 2, top + mark * 0.71)
  ctx.textAlign = "start"
  ctx.fillStyle = "rgba(245,245,247,0.82)"
  ctx.font = `500 ${u * (laptop ? 1.5 : 1.9)}px ${mono}`
  ctx.letterSpacing = `${u * 0.2}px`
  ctx.fillText(p.tagline.toUpperCase(), x + mark + u * 1.6, top + mark * 0.62)

  // Name: as large as the width allows.
  let size = u * (laptop ? 15 : 11.5)
  ctx.letterSpacing = "0px"
  ctx.font = `700 ${size}px ${display}`
  while (ctx.measureText(p.name).width > max && size > u * 3) {
    size *= 0.94
    ctx.font = `700 ${size}px ${display}`
  }
  let y = laptop ? h * 0.56 : h * 0.47
  ctx.fillStyle = "#f5f5f7"
  ctx.fillText(p.name, x - size * 0.03, y)

  // Status: where it runs, or that it is private.
  y += u * (laptop ? 4.6 : 5.2)
  const status = p.links.demo ? hostLabel(p.links.demo) : laptop ? "Private product · screens are not public" : "Private product"
  ctx.fillStyle = p.color
  ctx.beginPath()
  ctx.arc(x + u * 0.5, y - u * 0.55, u * 0.45, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = `500 ${u * (laptop ? 1.45 : 1.75)}px ${mono}`
  ctx.letterSpacing = `${u * 0.16}px`
  ctx.fillText(status.toUpperCase(), x + u * 1.9, y)
  ctx.letterSpacing = "0px"

  // Description.
  y += u * (laptop ? 5 : 6)
  ctx.fillStyle = "rgba(245,245,247,0.72)"
  const body = u * (laptop ? 2.15 : 2.6)
  ctx.font = `400 ${body}px ${sans}`
  for (const line of wrap(ctx, p.description, laptop ? max * 0.72 : max).slice(0, laptop ? 3 : 7)) {
    ctx.fillText(line, x, y)
    y += body * 1.5
  }

  // Technologies, as outlined chips.
  y += u * (laptop ? 1.6 : 2.4)
  const chip = u * (laptop ? 1.55 : 1.9)
  const chipH = chip * 2.5
  ctx.font = `500 ${chip}px ${sans}`
  ctx.lineWidth = Math.max(1, u * 0.12)
  let cx = x
  for (const t of p.technologies) {
    const cw = ctx.measureText(t).width + chip * 2.2
    if (cx + cw > x + max) {
      cx = x
      y += chipH + chip * 0.7
    }
    ctx.strokeStyle = "rgba(245,245,247,0.26)"
    ctx.fillStyle = "rgba(245,245,247,0.05)"
    ctx.beginPath()
    ctx.roundRect(cx, y, cw, chipH, chipH / 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = "#f5f5f7"
    ctx.fillText(t, cx + chip * 1.1, y + chipH * 0.64)
    cx += cw + chip * 0.7
  }
  return { win: 1, bar: 0, max: 0 }
}

/**
 * Draws a screenshot the way the device shows it. On the laptop a browser bar
 * with the product's address stays at the top. A capture that is taller than
 * the screen keeps its full height (up to MAX_H): the device scrolls it.
 * A short image is cropped like CSS `object-fit: cover`, top-aligned.
 */
function drawScreenshot(canvas: HTMLCanvasElement, img: HTMLImageElement, p: Project, kind: DeviceKind, q: number): ScreenWindow {
  const w = Math.round(CARD_SIZE[kind][0] * q)
  const h = Math.round(CARD_SIZE[kind][1] * q)
  const bar = kind === "laptop" ? Math.round(BAR_H * q) : 0
  const areaH = h - bar
  const k = Math.max(w / img.naturalWidth, areaH / img.naturalHeight)
  const pageH = Math.round(Math.min(Math.max(img.naturalHeight * k, areaH), MAX_H * q - bar))
  canvas.width = w
  canvas.height = bar + pageH
  const ctx = canvas.getContext("2d")
  if (!ctx) return { win: 1, bar: 0, max: 0 }
  const sw = w / k
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, 0, sw, pageH / k, 0, bar, w, pageH)

  if (bar) {
    ctx.fillStyle = "#ececef"
    ctx.fillRect(0, 0, w, bar)
    ctx.fillStyle = "rgba(0,0,0,0.12)"
    ctx.fillRect(0, bar - 2 * q, w, 2 * q)
    ctx.fillStyle = "#c9c9cf"
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.arc((52 + i * 38) * q, bar / 2, 11 * q, 0, Math.PI * 2)
      ctx.fill()
    }
    const label = p.links.demo ? hostLabel(p.links.demo) : p.name
    const pillW = Math.min(w * 0.46, 720 * q)
    const pillH = 52 * q
    ctx.fillStyle = "#ffffff"
    ctx.beginPath()
    ctx.roundRect((w - pillW) / 2, (bar - pillH) / 2, pillW, pillH, pillH / 2)
    ctx.fill()
    ctx.fillStyle = "#3c3c43"
    ctx.font = `500 ${26 * q}px ${fonts().sans}`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(label, w / 2, bar / 2 + 1)
    ctx.textAlign = "start"
    ctx.textBaseline = "alphabetic"
  }
  const total = canvas.height
  return { win: h / total, bar: bar / h, max: (total - h) / total }
}

/**
 * One screen texture per product, for the device it shows on. Each one starts
 * as the product's cover card. A product with a capture or a screenshot
 * switches to it when the image has loaded; if the image fails, the card stays.
 * `version` goes up each time a screen changes.
 */
export function useScreenTextures(projects: Project[], kindOf: (p: Project) => DeviceKind): { textures: THREE.Texture[]; version: number } {
  // Small screens get smaller textures: the device is small there, and memory is short.
  const q = useMemo(() => (typeof window !== "undefined" && window.innerWidth < 768 ? 0.6 : 1), [])
  const textures = useMemo(
    () =>
      projects.map((p) => {
        const canvas = document.createElement("canvas")
        const t = new THREE.CanvasTexture(canvas)
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        t.userData.window = drawTitleCard(canvas, p, kindOf(p), q)
        return t
      }),
    [projects, kindOf, q],
  )
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let alive = true
    const bump = () => alive && setVersion((v) => v + 1)
    const shot: (HTMLImageElement | null)[] = projects.map(() => null)
    const redraw = (i: number) => {
      const p = projects[i]
      const canvas = textures[i].image as HTMLCanvasElement
      const before = canvas.width + "x" + canvas.height
      const img = shot[i]
      textures[i].userData.window = img ? drawScreenshot(canvas, img, p, kindOf(p), q) : drawTitleCard(canvas, p, kindOf(p), q)
      // A canvas that changed size needs a new GPU texture, not an update of the old one.
      if (before !== canvas.width + "x" + canvas.height) textures[i].dispose()
      textures[i].needsUpdate = true
    }
    const load = (i: number) => {
      const src = projects[i].screen ?? projects[i].image
      if (!src || !alive) return
      const img = new Image()
      img.decoding = "async"
      img.onload = () => {
        if (!alive) return
        shot[i] = img
        redraw(i)
        bump()
      }
      // On error the cover card stays.
      img.src = src
    }
    // The first product is on screen at once; the others can wait for the page to settle.
    load(0)
    const later = window.setTimeout(() => projects.forEach((_, i) => i > 0 && load(i)), 1200)
    // The web fonts may arrive after the first draw; draw again when they are in.
    const { display, sans, mono } = fonts()
    Promise.all([
      document.fonts.load(`700 48px ${display}`),
      document.fonts.load(`400 24px ${sans}`),
      document.fonts.load(`500 24px ${sans}`),
      document.fonts.load(`500 24px ${mono}`),
    ])
      .catch(() => undefined) // a font that fails to load leaves the first draw in place
      .then(() => {
        if (!alive) return
        projects.forEach((_, i) => redraw(i))
        bump()
      })
    return () => {
      alive = false
      window.clearTimeout(later)
      textures.forEach((t) => t.dispose())
    }
  }, [textures, projects, kindOf, q])

  return { textures, version }
}
