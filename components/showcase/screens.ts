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

/** A small random source that gives the same numbers for the same product each time. */
function seeded(text: string): () => number {
  let a = 2166136261
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Art = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, rnd: () => number, u: number) => void

/** Land seen from above: height lines, and a flight path with its stops. For drone and field work. */
const artMap: Art = (ctx, x, y, w, h, color, rnd, u) => {
  const cx = x + w * (0.4 + rnd() * 0.2)
  const cy = y + h * (0.4 + rnd() * 0.2)
  const far = Math.hypot(w, h)
  const a1 = rnd() * 6
  const a2 = rnd() * 6
  ctx.lineWidth = Math.max(1, u * 0.09)
  for (let r = far * 0.04; r < far * 0.75; r += far * 0.034) {
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.1 + 0.22 * (1 - r / (far * 0.75))
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2
      const k = 1 + 0.16 * Math.sin(a * 3 + a1 + r * 0.004) + 0.09 * Math.sin(a * 5 + a2 - r * 0.007)
      const px = cx + Math.cos(a) * r * k
      const py = cy + Math.sin(a) * r * k * 0.82
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  // The flight path.
  const pts = Array.from({ length: 6 }, (_, i) => [x + w * (0.1 + 0.16 * i + rnd() * 0.06), y + h * (0.22 + rnd() * 0.56)] as const)
  ctx.globalAlpha = 1
  ctx.setLineDash([u * 1.1, u * 0.8])
  ctx.strokeStyle = "#f5f5f7"
  ctx.lineWidth = Math.max(1.5, u * 0.16)
  ctx.beginPath()
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
  ctx.stroke()
  ctx.setLineDash([])
  pts.forEach(([px, py], i) => {
    const last = i === pts.length - 1
    ctx.fillStyle = last ? color : "#08080a"
    ctx.strokeStyle = last ? color : "#f5f5f7"
    ctx.beginPath()
    ctx.arc(px, py, u * (last ? 0.9 : 0.6), 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    if (last) {
      // The drone: a target mark at the end of the path.
      ctx.globalAlpha = 0.6
      for (const r of [2.2, 3.8]) {
        ctx.beginPath()
        ctx.arc(px, py, u * r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(px - u * 5.2, py)
      ctx.lineTo(px + u * 5.2, py)
      ctx.moveTo(px, py - u * 5.2)
      ctx.lineTo(px, py + u * 5.2)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  })
}

/** Water: layers of waves, with a chain of blocks above them. For the water-share ledger. */
const artWater: Art = (ctx, x, y, w, h, color, rnd, u) => {
  const n = 9
  for (let i = 0; i < n; i++) {
    const y0 = y + h * (0.46 + (i / n) * 0.6)
    const amp = u * (1.2 + i * 0.5)
    const len = u * (13 + rnd() * 10)
    const ph = rnd() * 6
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    for (let px = x; px <= x + w; px += u * 0.8) ctx.lineTo(px, y0 + Math.sin(px / len + ph) * amp + Math.sin(px / (len * 0.37) + ph * 2) * amp * 0.3)
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
    ctx.globalAlpha = 0.1 + i * 0.035
    ctx.fillStyle = color
    ctx.fill()
    ctx.globalAlpha = 0.5
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1, u * 0.1)
    ctx.stroke()
  }
  // The chain: six-sided blocks joined by a line.
  const count = 5
  const r = Math.min(w / (count * 2.9), h * 0.11)
  const hex = (cx: number, cy: number, rr: number) => {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3
      const px = cx + Math.cos(a) * rr
      const py = cy + Math.sin(a) * rr
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
  }
  const cs = Array.from({ length: count }, (_, i) => [x + w * 0.14 + i * ((w * 0.72) / (count - 1)), y + h * (0.24 + (i % 2) * 0.09)] as const)
  ctx.globalAlpha = 0.55
  ctx.strokeStyle = "#f5f5f7"
  ctx.lineWidth = Math.max(1, u * 0.12)
  ctx.beginPath()
  cs.forEach(([cx, cy], i) => (i ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy)))
  ctx.stroke()
  cs.forEach(([cx, cy], i) => {
    ctx.globalAlpha = 1
    hex(cx, cy, r)
    ctx.fillStyle = "#0b0f10"
    ctx.fill()
    ctx.strokeStyle = i === count - 1 ? "#f5f5f7" : color
    ctx.lineWidth = Math.max(1.5, u * 0.2)
    ctx.stroke()
    // A drop in each block.
    ctx.fillStyle = color
    ctx.globalAlpha = 0.9
    ctx.beginPath()
    ctx.moveTo(cx, cy - r * 0.46)
    ctx.bezierCurveTo(cx + r * 0.5, cy + r * 0.05, cx + r * 0.3, cy + r * 0.46, cx, cy + r * 0.46)
    ctx.bezierCurveTo(cx - r * 0.3, cy + r * 0.46, cx - r * 0.5, cy + r * 0.05, cx, cy - r * 0.46)
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

/** Gauge rings with a done mark in the middle. For inspection work. */
const artRings: Art = (ctx, x, y, w, h, color, rnd, u) => {
  const cx = x + w * 0.5
  const cy = y + h * 0.52
  const R = Math.min(w, h) * 0.44
  ctx.lineCap = "round"
  for (let i = 0; i < 5; i++) {
    const r = R * (1 - i * 0.17)
    ctx.lineWidth = Math.max(2, R * 0.05)
    ctx.strokeStyle = "rgba(255,255,255,0.07)"
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
    const from = -Math.PI / 2 + rnd() * 1.2
    ctx.strokeStyle = color
    ctx.globalAlpha = 1 - i * 0.16
    ctx.beginPath()
    ctx.arc(cx, cy, r, from, from + Math.PI * (0.7 + rnd() * 1.0))
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  // Marks around the outside, like a dial.
  ctx.lineWidth = Math.max(1, u * 0.1)
  ctx.strokeStyle = "rgba(255,255,255,0.3)"
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const long = i % 5 === 0
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * R * 1.09, cy + Math.sin(a) * R * 1.09)
    ctx.lineTo(cx + Math.cos(a) * R * (long ? 1.17 : 1.13), cy + Math.sin(a) * R * (long ? 1.17 : 1.13))
    ctx.stroke()
  }
  // The done mark.
  ctx.strokeStyle = "#f5f5f7"
  ctx.lineWidth = Math.max(3, R * 0.07)
  ctx.lineJoin = "round"
  ctx.beginPath()
  ctx.moveTo(cx - R * 0.13, cy + R * 0.01)
  ctx.lineTo(cx - R * 0.03, cy + R * 0.11)
  ctx.lineTo(cx + R * 0.15, cy - R * 0.1)
  ctx.stroke()
  ctx.lineCap = "butt"
  ctx.lineJoin = "miter"
}

/** A price chart: candles and a soft line through them. For the exchange. */
const artCandles: Art = (ctx, x, y, w, h, color, rnd, u) => {
  const n = Math.max(12, Math.round(w / (u * 3.1)))
  const step = w / n
  let v = 0.55
  const mids: [number, number][] = []
  ctx.strokeStyle = "rgba(255,255,255,0.06)"
  ctx.lineWidth = Math.max(1, u * 0.06)
  for (let i = 1; i < 5; i++) {
    ctx.beginPath()
    ctx.moveTo(x, y + (h * i) / 5)
    ctx.lineTo(x + w, y + (h * i) / 5)
    ctx.stroke()
  }
  for (let i = 0; i < n; i++) {
    const open = v
    v = Math.min(0.9, Math.max(0.14, v + (rnd() - 0.44) * 0.3))
    const up = v >= open
    const hi = Math.max(open, v) + rnd() * 0.1
    const lo = Math.min(open, v) - rnd() * 0.1
    const px = x + step * (i + 0.5)
    const Y = (t: number) => y + h * (1 - t)
    ctx.strokeStyle = ctx.fillStyle = up ? color : "rgba(245,245,247,0.42)"
    ctx.lineWidth = Math.max(1, u * 0.12)
    ctx.beginPath()
    ctx.moveTo(px, Y(hi))
    ctx.lineTo(px, Y(lo))
    ctx.stroke()
    ctx.beginPath()
    ctx.roundRect(px - step * 0.3, Y(Math.max(open, v)), step * 0.6, Math.max(u * 0.4, Math.abs(Y(open) - Y(v))), step * 0.1)
    ctx.fill()
    mids.push([px, Y((open + v) / 2 - 0.2)])
  }
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.55
  ctx.lineWidth = Math.max(1.5, u * 0.18)
  ctx.beginPath()
  mids.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
  ctx.stroke()
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.globalAlpha = 0.07
  ctx.fillStyle = color
  ctx.fill()
  ctx.globalAlpha = 1
}

/** Signal traces, one above the other. The picture for a product with no own picture. */
const artSignal: Art = (ctx, x, y, w, h, color, rnd, u) => {
  const rows = 22
  for (let i = 0; i < rows; i++) {
    const y0 = y + h * (0.12 + (i / rows) * 0.8)
    const ph = rnd() * 9
    const at = 0.3 + rnd() * 0.4
    ctx.beginPath()
    for (let px = x; px <= x + w; px += u * 0.5) {
      const t = (px - x) / w
      const env = Math.exp(-Math.pow((t - at) * 4.2, 2))
      const py = y0 - env * (Math.abs(Math.sin(t * 34 + ph)) * h * 0.09 + Math.sin(t * 90 + ph) * h * 0.012)
      if (px === x) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.strokeStyle = i % 4 === 0 ? color : "rgba(245,245,247,0.34)"
    ctx.lineWidth = Math.max(1, u * 0.1)
    ctx.stroke()
  }
}

/* ───────────── drawn app mockups ───────────── */

type UI = { ctx: CanvasRenderingContext2D; u: number; w: number; h: number; color: string; f: ReturnType<typeof fonts>; rnd: () => number }
const INK = "#f5f5f7"
const DIM = "rgba(245,245,247,0.55)"
const LINE = "rgba(255,255,255,0.09)"

function panel(ui: UI, x: number, y: number, w: number, h: number, fill = "#14161d") {
  const { ctx, u } = ui
  ctx.fillStyle = fill
  ctx.strokeStyle = LINE
  ctx.lineWidth = Math.max(1, u * 0.08)
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, u * 1.1)
  ctx.fill()
  ctx.stroke()
}
function label(ui: UI, text: string, x: number, y: number, size: number, o: { weight?: number; fill?: string; font?: "sans" | "mono" | "display"; align?: CanvasTextAlign; track?: number } = {}) {
  const { ctx, u, f } = ui
  ctx.font = `${o.weight ?? 500} ${size * u}px ${f[o.font ?? "sans"]}`
  ctx.letterSpacing = `${(o.track ?? 0) * u}px`
  ctx.fillStyle = o.fill ?? INK
  ctx.textAlign = o.align ?? "start"
  ctx.fillText(text, x, y)
  ctx.textAlign = "start"
  ctx.letterSpacing = "0px"
}
/** A grey bar that stands for a value. A mockup shows no numbers that could be read as real data. */
function ghost(ui: UI, x: number, y: number, w: number, h: number, alpha = 0.14) {
  const { ctx } = ui
  ctx.fillStyle = `rgba(255,255,255,${alpha})`
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.fill()
}
function pillTag(ui: UI, text: string, right: number, y: number, size: number, on: boolean) {
  const { ctx, u, f, color } = ui
  ctx.font = `600 ${size * u}px ${f.mono}`
  ctx.letterSpacing = `${u * 0.12}px`
  const w = ctx.measureText(text).width + size * u * 1.8
  const h = size * u * 2.2
  ctx.beginPath()
  ctx.roundRect(right - w, y, w, h, h / 2)
  ctx.globalAlpha = on ? 0.18 : 1
  ctx.fillStyle = on ? color : "rgba(255,255,255,0.06)"
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.fillStyle = on ? color : DIM
  ctx.fillText(text, right - w + size * u * 0.9, y + h * 0.68)
  ctx.letterSpacing = "0px"
  return w
}
/** Every mockup says what it is. */
const conceptTag = (ui: UI, right: number, y: number, size: number) => pillTag(ui, "CONCEPT MOCKUP", right, y, size, true)

function logoMark(ui: UI, name: string, x: number, y: number, size: number) {
  const { ctx, u, f, color } = ui
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, size * u, size * u, size * u * 0.26)
  ctx.fill()
  ctx.fillStyle = "#08080a"
  ctx.font = `800 ${size * u * 0.62}px ${f.display}`
  ctx.textAlign = "center"
  ctx.fillText(name[0], x + (size * u) / 2, y + size * u * 0.72)
  ctx.textAlign = "start"
}
function clipTo(ui: UI, x: number, y: number, w: number, h: number, draw: () => void) {
  const { ctx, u } = ui
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, u * 1.1)
  ctx.clip()
  draw()
  ctx.restore()
  ctx.globalAlpha = 1
}
function trace(ui: UI, x: number, y: number, w: number, h: number, stroke: string, fill = false) {
  const { ctx, u, rnd } = ui
  let v = 0.5
  ctx.beginPath()
  const n = 40
  for (let i = 0; i <= n; i++) {
    v = Math.min(0.95, Math.max(0.05, v + (rnd() - 0.47) * 0.2))
    const px = x + (w * i) / n
    const py = y + h * (1 - v)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.strokeStyle = stroke
  ctx.lineWidth = Math.max(1.5, u * 0.16)
  ctx.lineJoin = "round"
  ctx.stroke()
  if (fill) {
    ctx.lineTo(x + w, y + h)
    ctx.lineTo(x, y + h)
    ctx.closePath()
    ctx.globalAlpha = 0.14
    ctx.fillStyle = stroke
    ctx.fill()
    ctx.globalAlpha = 1
  }
  ctx.lineJoin = "miter"
}
function tabBar(ui: UI, tabs: string[], active: number) {
  const { ctx, u, w, h, color } = ui
  const top = h - u * 11
  ctx.fillStyle = "#0e0f14"
  ctx.fillRect(0, top, w, u * 11)
  ctx.fillStyle = LINE
  ctx.fillRect(0, top, w, Math.max(1, u * 0.08))
  tabs.forEach((t, i) => {
    const cx = (w * (i + 0.5)) / tabs.length
    ctx.fillStyle = i === active ? color : "rgba(255,255,255,0.28)"
    ctx.beginPath()
    ctx.roundRect(cx - u * 1.3, top + u * 2.2, u * 2.6, u * 2.6, u * 0.7)
    ctx.fill()
    label(ui, t, cx, top + u * 7.4, 1.3, { align: "center", fill: i === active ? INK : DIM })
  })
}

type Mock = (ui: UI) => void

/** Esbaar: an operations screen. Map with a flight path, the rig camera, drilling traces. */
const mockOps: Mock = (ui) => {
  const { ctx, u, w, h, color } = ui
  const side = u * 15
  ctx.fillStyle = "#0e0f14"
  ctx.fillRect(0, 0, side, h)
  logoMark(ui, "E", u * 2.4, u * 2.6, 3)
  label(ui, "Esbaar", u * 6.4, u * 4.8, 1.9, { weight: 700 })
  ;["Missions", "Permits", "Rig live", "Data", "Reports"].forEach((t, i) => {
    const y = u * (11 + i * 4.6)
    if (i === 0) {
      ctx.globalAlpha = 0.16
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(u * 1.4, y - u * 2.2, side - u * 2.8, u * 3.5, u * 0.8)
      ctx.fill()
      ctx.globalAlpha = 1
    }
    ctx.fillStyle = i === 0 ? color : "rgba(255,255,255,0.3)"
    ctx.beginPath()
    ctx.roundRect(u * 2.6, y - u * 1.25, u * 1.5, u * 1.5, u * 0.4)
    ctx.fill()
    label(ui, t, u * 5.4, y, 1.45, { fill: i === 0 ? INK : DIM })
  })
  // Top bar.
  label(ui, "Missions", side + u * 2.5, u * 5, 2.3, { weight: 700 })
  const tag = conceptTag(ui, w - u * 2.5, u * 2.6, 1.05)
  pillTag(ui, "● LIVE", w - u * 3.5 - tag, u * 2.6, 1.05, false)
  // The map.
  const top = u * 8.5
  const mx = side + u * 2.5
  const mw = u * 49
  const mh = h - top - u * 2.5
  panel(ui, mx, top, mw, mh, "#0f1117")
  clipTo(ui, mx, top, mw, mh, () => artMap(ctx, mx, top, mw, mh, color, ui.rnd, u))
  pillTag(ui, "FLIGHT PATH", mx + u * 13.5, top + u * 1.6, 1, false)
  // The rig camera.
  const rx = mx + mw + u * 2
  const rw = w - rx - u * 2.5
  const ch = u * 22
  panel(ui, rx, top, rw, ch)
  label(ui, "Rig camera · WebRTC", rx + u * 1.8, top + u * 3.1, 1.3, { fill: DIM })
  const vx = rx + u * 1.6
  const vy = top + u * 4.6
  const vw = rw - u * 3.2
  const vh = ch - u * 6.2
  clipTo(ui, vx, vy, vw, vh, () => {
    const g = ctx.createLinearGradient(0, vy, 0, vy + vh)
    g.addColorStop(0, "#232735")
    g.addColorStop(1, "#0b0c11")
    ctx.fillStyle = g
    ctx.fillRect(vx, vy, vw, vh)
    // A drilling tower, as plain lines.
    const cx = vx + vw * 0.5
    ctx.strokeStyle = "rgba(245,245,247,0.5)"
    ctx.lineWidth = Math.max(1.5, u * 0.16)
    ctx.beginPath()
    ctx.moveTo(cx - vw * 0.13, vy + vh)
    ctx.lineTo(cx - vw * 0.03, vy + vh * 0.14)
    ctx.lineTo(cx + vw * 0.03, vy + vh * 0.14)
    ctx.lineTo(cx + vw * 0.13, vy + vh)
    for (let i = 1; i < 5; i++) {
      const k = i / 5
      const half = vw * (0.03 + 0.1 * k)
      const yy = vy + vh * (0.14 + 0.86 * k)
      ctx.moveTo(cx - half, yy)
      ctx.lineTo(cx + half, yy)
    }
    ctx.stroke()
  })
  ctx.fillStyle = "#ff453a"
  ctx.beginPath()
  ctx.arc(vx + u * 1.6, vy + u * 1.7, u * 0.5, 0, Math.PI * 2)
  ctx.fill()
  label(ui, "LIVE", vx + u * 2.7, vy + u * 2.1, 1, { font: "mono", weight: 600 })
  // Drilling traces.
  const ty = top + ch + u * 2
  const th = h - ty - u * 2.5
  panel(ui, rx, ty, rw, th)
  label(ui, "Drilling telemetry · WITS", rx + u * 1.8, ty + u * 3.1, 1.3, { fill: DIM })
  const rows = ["Depth", "Hook load", "RPM"]
  const rh = (th - u * 5.5) / rows.length
  rows.forEach((t, i) => {
    const y = ty + u * 4.6 + i * rh
    label(ui, t, rx + u * 1.8, y + rh * 0.6, 1.15, { fill: DIM, font: "mono" })
    trace(ui, rx + u * 9.5, y + rh * 0.12, rw - u * 11.3, rh * 0.76, i === 0 ? color : "rgba(245,245,247,0.6)")
  })
}

/** Parswater: a market screen. Three cards, the share price, the ledger of blocks. */
const mockLedger: Mock = (ui) => {
  const { ctx, u, w, h, color } = ui
  ctx.fillStyle = "#0e0f14"
  ctx.fillRect(0, 0, w, u * 7)
  logoMark(ui, "P", u * 3, u * 2, 3)
  label(ui, "Parswater", u * 7.2, u * 4.3, 1.9, { weight: 700 })
  ;["Market", "My shares", "Ledger", "Reports"].forEach((t, i) => label(ui, t, u * (22 + i * 9.5), u * 4.2, 1.4, { fill: i === 0 ? INK : DIM, weight: i === 0 ? 600 : 500 }))
  ctx.fillStyle = color
  ctx.fillRect(u * 22, u * 6.7, u * 5.6, u * 0.3)
  conceptTag(ui, w - u * 3, u * 2.4, 1.05)

  const pad = u * 3
  const cw = (w - pad * 2 - u * 4) / 3
  ;["Water shares", "Open orders", "Last block"].forEach((t, i) => {
    const x = pad + i * (cw + u * 2)
    panel(ui, x, u * 9.5, cw, u * 12.5)
    label(ui, t, x + u * 2, u * 13, 1.3, { fill: DIM })
    ghost(ui, x + u * 2, u * 15.4, cw * 0.34, u * 2.6, 0.26)
    ghost(ui, x + u * 2, u * 19.4, cw * 0.2, u * 0.9)
    trace(ui, x + cw * 0.5, u * 12.5, cw * 0.44, u * 7, i === 0 ? color : "rgba(245,245,247,0.5)")
  })
  // Share price.
  const top = u * 24.5
  const ph = h - top - u * 2.5
  const pw = u * 58
  panel(ui, pad, top, pw, ph)
  label(ui, "Share price", pad + u * 2, top + u * 3.6, 1.6, { weight: 600 })
  let px = pad + pw - u * 2
  ;["1Y", "1M", "1W", "1D"].forEach((t, i) => (px -= pillTag(ui, t, px, top + u * 1.5, 1, i === 2) + u * 0.6))
  clipTo(ui, pad, top + u * 6, pw, ph - u * 6, () => {
    trace(ui, pad, top + u * 13, pw, ph - u * 13, "rgba(245,245,247,0.4)", true)
    trace(ui, pad, top + u * 8, pw, ph - u * 8, color, true)
  })
  // Ledger.
  const lx = pad + pw + u * 2
  const lw = w - lx - pad
  panel(ui, lx, top, lw, ph)
  label(ui, "Ledger", lx + u * 2, top + u * 3.6, 1.6, { weight: 600 })
  const rh = (ph - u * 6.5) / 5
  for (let i = 0; i < 5; i++) {
    const y = top + u * 5.5 + i * rh
    ctx.fillStyle = LINE
    ctx.fillRect(lx + u * 2, y, lw - u * 4, Math.max(1, u * 0.08))
    const cx = lx + u * 3.6
    const cy = y + rh / 2
    ctx.beginPath()
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3
      const hx = cx + Math.cos(a) * u * 1.3
      const hy = cy + Math.sin(a) * u * 1.3
      if (k === 0) ctx.moveTo(hx, hy)
      else ctx.lineTo(hx, hy)
    }
    ctx.closePath()
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1.5, u * 0.16)
    ctx.stroke()
    ghost(ui, lx + u * 6.4, cy - u * 1.3, lw * (0.26 + ui.rnd() * 0.12), u * 1, 0.24)
    ghost(ui, lx + u * 6.4, cy + u * 0.5, lw * (0.14 + ui.rnd() * 0.1), u * 0.8)
    pillTag(ui, i === 0 ? "PENDING" : "CONFIRMED", lx + lw - u * 2, cy - u * 1.05, 0.95, i !== 0)
  }
}

/** Sipan: the inspection app. Progress of the day and the list of checks. */
const mockInspect: Mock = (ui) => {
  const { ctx, u, w, h, color } = ui
  const pad = u * 3.4
  label(ui, "Inspections", pad, u * 12.4, 3.5, { weight: 700 })
  conceptTag(ui, w - pad, u * 14.6, 1.15)
  label(ui, "Unit check · today", pad, u * 16.4, 1.6, { fill: DIM })
  // Progress card.
  const cy = u * 20
  const ch = u * 25
  panel(ui, pad, cy, w - pad * 2, ch)
  artRings(ctx, pad + u * 2.5, cy + u * 2.5, u * 17, ch - u * 5, color, ui.rnd, u)
  const tx = pad + u * 24.5
  label(ui, "Progress", tx, cy + u * 7, 1.6, { fill: DIM })
  ghost(ui, tx, cy + u * 9.2, u * 9, u * 2.8, 0.28)
  label(ui, "Lifecycle", tx, cy + u * 17, 1.6, { fill: DIM })
  ghost(ui, tx, cy + u * 18.8, u * 13, u * 1.1)
  ghost(ui, tx, cy + u * 18.8, u * 8, u * 1.1, 0.5)
  // The checks.
  label(ui, "Checklist", pad, cy + ch + u * 6, 2.1, { weight: 600 })
  const items = ["Pressure valve", "Wellhead seal", "Pump unit", "Safety lines", "Final report"]
  const rh = u * 8
  items.forEach((t, i) => {
    const y = cy + ch + u * 8.5 + i * (rh + u * 1.1)
    const done = i < 3
    panel(ui, pad, y, w - pad * 2, rh)
    const cx = pad + u * 4
    const my = y + rh / 2
    ctx.beginPath()
    ctx.arc(cx, my, u * 1.7, 0, Math.PI * 2)
    if (done) {
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = "#0b0c10"
      ctx.lineWidth = Math.max(2, u * 0.4)
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(cx - u * 0.75, my + u * 0.05)
      ctx.lineTo(cx - u * 0.15, my + u * 0.65)
      ctx.lineTo(cx + u * 0.85, my - u * 0.55)
      ctx.stroke()
      ctx.lineCap = "butt"
      ctx.lineJoin = "miter"
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.3)"
      ctx.lineWidth = Math.max(1.5, u * 0.22)
      ctx.stroke()
    }
    label(ui, t, pad + u * 7.6, my + u * 0.7, 1.9, { fill: done ? INK : DIM })
    pillTag(ui, done ? "DONE" : "OPEN", w - pad - u * 2, my - u * 1.3, 1.15, done)
  })
  tabBar(ui, ["Home", "Tasks", "Tickets", "Reports"], 1)
}

/** Biratex: the exchange app. Portfolio card, price chart, buy and sell, the coin list. */
const mockExchange: Mock = (ui) => {
  const { ctx, u, w, color } = ui
  const pad = u * 3.4
  label(ui, "Markets", pad, u * 12.4, 3.5, { weight: 700 })
  conceptTag(ui, w - pad, u * 14.6, 1.15)
  // Portfolio.
  const by = u * 19
  const bh = u * 15
  const g = ctx.createLinearGradient(pad, by, w - pad, by + bh)
  g.addColorStop(0, color)
  g.addColorStop(1, "#14161d")
  ctx.globalAlpha = 0.9
  panel(ui, pad, by, w - pad * 2, bh, "#14161d")
  ctx.globalAlpha = 0.32
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.roundRect(pad, by, w - pad * 2, bh, u * 1.1)
  ctx.fill()
  ctx.globalAlpha = 1
  label(ui, "Portfolio", pad + u * 2.4, by + u * 4.4, 1.6, { fill: "rgba(245,245,247,0.75)" })
  ghost(ui, pad + u * 2.4, by + u * 6.6, u * 17, u * 3.4, 0.4)
  ghost(ui, pad + u * 2.4, by + u * 11.4, u * 8, u * 1.1, 0.25)
  // Chart.
  const cy = by + bh + u * 2
  const ch = u * 26
  panel(ui, pad, cy, w - pad * 2, ch)
  label(ui, "BTC / USDT", pad + u * 2.4, cy + u * 4.2, 1.9, { weight: 600 })
  let px = w - pad - u * 2
  ;["1D", "4H", "1H"].forEach((t, i) => (px -= pillTag(ui, t, px, cy + u * 1.9, 1.1, i === 1) + u * 0.6))
  artCandles(ctx, pad + u * 2, cy + u * 7, w - pad * 2 - u * 4, ch - u * 9, color, ui.rnd, u)
  // Buy and sell.
  const ay = cy + ch + u * 2
  const bw = (w - pad * 2 - u * 1.6) / 2
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(pad, ay, bw, u * 6.4, u * 3.2)
  ctx.fill()
  label(ui, "Buy", pad + bw / 2, ay + u * 4, 2, { weight: 700, fill: "#08080a", align: "center" })
  ctx.strokeStyle = "rgba(255,255,255,0.3)"
  ctx.lineWidth = Math.max(1.5, u * 0.16)
  ctx.beginPath()
  ctx.roundRect(pad + bw + u * 1.6, ay, bw, u * 6.4, u * 3.2)
  ctx.stroke()
  label(ui, "Sell", pad + bw * 1.5 + u * 1.6, ay + u * 4, 2, { weight: 700, align: "center" })
  // Coins.
  ;["BTC", "ETH", "USDT"].forEach((t, i) => {
    const y = ay + u * 9 + i * u * 7.4
    ctx.fillStyle = LINE
    ctx.fillRect(pad, y + u * 7, w - pad * 2, Math.max(1, u * 0.08))
    ctx.fillStyle = i === 0 ? color : "rgba(255,255,255,0.14)"
    ctx.beginPath()
    ctx.arc(pad + u * 2.4, y + u * 3.4, u * 2.2, 0, Math.PI * 2)
    ctx.fill()
    label(ui, t[0], pad + u * 2.4, y + u * 4.2, 2, { weight: 700, fill: i === 0 ? "#08080a" : INK, align: "center" })
    label(ui, t, pad + u * 6.4, y + u * 3, 1.9, { weight: 600 })
    ghost(ui, pad + u * 6.4, y + u * 4.4, u * 7, u * 0.9)
    trace(ui, w - pad - u * 13, y + u * 1.2, u * 12.4, u * 4.4, i === 2 ? "rgba(245,245,247,0.5)" : color)
  })
  tabBar(ui, ["Markets", "Trade", "Wallet", "Profile"], 0)
}

/** The drawn app screen for each product that has no screenshot. */
const MOCK: Record<string, Mock> = { Esbaar: mockOps, Parswater: mockLedger, Sipan: mockInspect, Biratex: mockExchange }

/**
 * Draws the screen for a product that has no screenshot. A product in MOCK gets
 * a drawn app screen with a "concept mockup" label: it is not the real screen
 * and it shows no numbers. Any other product gets a cover with its name and facts.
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

  const mock = MOCK[p.name]
  if (mock) {
    ctx.fillStyle = "#0b0c10"
    ctx.fillRect(0, 0, w, h)
    ctx.textBaseline = "alphabetic"
    mock({ ctx, u, w, h, color: p.color, f: { display, sans, mono }, rnd: seeded(p.name) })
    return { win: 1, bar: 0, max: 0 }
  }

  ctx.fillStyle = "#08080a"
  ctx.fillRect(0, 0, w, h)
  const far = Math.max(w, h)
  glow(ctx, laptop ? w * 0.8 : w * 0.5, laptop ? h * 0.4 : h * 0.22, far * 0.62, p.color, 0.3)
  glow(ctx, w * 0.02, h * 1.02, far * 0.5, p.color, 0.16)

  // The picture: the right half of a laptop screen, the top part of a phone screen.
  const ax = laptop ? w * 0.47 : 0
  const ay = laptop ? 0 : h * 0.045
  const aw = laptop ? w * 0.53 : w
  const ah = laptop ? h : h * 0.36
  ctx.save()
  ctx.beginPath()
  ctx.rect(ax, ay, aw, ah)
  ctx.clip()
  const inset = u * (laptop ? 3 : 2.5)
  artSignal(ctx, ax + inset, ay + inset, aw - inset * 2, ah - inset * 2, p.color, seeded(p.name), u)
  ctx.restore()
  ctx.globalAlpha = 1
  // The picture fades into the page on the side of the text.
  const fade = laptop ? ctx.createLinearGradient(ax, 0, ax + aw * 0.34, 0) : ctx.createLinearGradient(0, ay + ah, 0, ay + ah * 0.72)
  fade.addColorStop(0, "#08080a")
  fade.addColorStop(1, "rgba(8,8,10,0)")
  ctx.fillStyle = fade
  ctx.fillRect(ax, ay, aw, ah + 1)

  const x = u * (laptop ? 7 : 4.5)
  const max = laptop ? w * 0.47 - x : w - x * 2
  ctx.textBaseline = "alphabetic"

  // Top row: the product's mark and what kind of product it is.
  const mark = u * (laptop ? 4.6 : 5.4)
  const top = laptop ? u * 7 : h * 0.43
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
  ctx.font = `500 ${u * (laptop ? 1.4 : 1.8)}px ${mono}`
  ctx.letterSpacing = `${u * 0.2}px`
  ctx.fillText(p.tagline.toUpperCase(), x + mark + u * 1.6, top + mark * 0.62)

  // Name: as large as the width allows.
  let size = u * (laptop ? 11.5 : 10.5)
  ctx.letterSpacing = "0px"
  const setName = () => {
    ctx.font = `800 ${size}px ${display}`
    ctx.fontStretch = "condensed"
  }
  setName()
  while (ctx.measureText(p.name).width > max && size > u * 3) {
    size *= 0.94
    setName()
  }
  let y = laptop ? h * 0.47 : top + mark + size * 1.02
  ctx.fillStyle = "#f5f5f7"
  ctx.fillText(p.name, x - size * 0.03, y)
  ctx.fontStretch = "normal"

  // Status: where it runs, or that it is private and this is a concept picture.
  y += u * (laptop ? 4.2 : 4.8)
  const status = p.links.demo ? hostLabel(p.links.demo) : "Private product · concept picture"
  ctx.fillStyle = p.color
  ctx.beginPath()
  ctx.arc(x + u * 0.5, y - u * 0.55, u * 0.45, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = `500 ${u * (laptop ? 1.3 : 1.6)}px ${mono}`
  ctx.letterSpacing = `${u * 0.16}px`
  ctx.fillText(status.toUpperCase(), x + u * 1.9, y)
  ctx.letterSpacing = "0px"

  // Description.
  y += u * (laptop ? 4.6 : 5.4)
  ctx.fillStyle = "rgba(245,245,247,0.72)"
  const body = u * (laptop ? 1.9 : 2.12)
  ctx.font = `400 ${body}px ${sans}`
  for (const line of wrap(ctx, p.description, max).slice(0, laptop ? 5 : 7)) {
    ctx.fillText(line, x, y)
    y += body * 1.5
  }

  // Technologies, as outlined chips.
  y += u * (laptop ? 1.4 : 2)
  const chip = u * (laptop ? 1.4 : 1.8)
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
      document.fonts.load(`800 48px ${display}`),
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
