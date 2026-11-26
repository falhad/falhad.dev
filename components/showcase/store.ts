// Small external store shared by the HTML (sections, nav) and the 3D stage.
// Frame values (progress, pointer) are written directly and never notify React.
// Values the UI shows go through setStage() so React re-renders once per change.
import { useSyncExternalStore } from "react"

export type StageState = {
  /** "live": pinned Work section + 3D devices. "static": plain list, no canvas. */
  mode: "static" | "live"
  dark: boolean
  /** The page has checked the device and chosen its mode. */
  decided: boolean
  /** The opening still covers the page. The hero waits for it. */
  intro: boolean
  /** The canvas has drawn the devices. */
  ready: boolean
  /** WebGL or a model failed: the CSS device frames stay visible. */
  failed: boolean
  /** id of the section at the middle of the screen. */
  section: string
  /** Active product, 0..n-1. */
  step: number
  /** The pointer is over a device that opens a live product. */
  tip: boolean
  /** 0..1 through the active product's part of the Work scroll (frame value). */
  stepProgress: number
  /** 0..1 down the whole page (frame value). */
  pageProgress: number
  /** 0..1 through the contact section — closes the laptop lid (frame value). */
  endProgress: number
  /** Pointer position, -1..1 on both axes (frame value). */
  pointer: [number, number]
}

export const stage: StageState = {
  mode: "static",
  dark: true,
  decided: false,
  intro: true,
  ready: false,
  failed: false,
  section: "top",
  step: 0,
  tip: false,
  stepProgress: 0,
  pageProgress: 0,
  endProgress: 0,
  pointer: [0, 0],
}

const listeners = new Set<() => void>()
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** Low-level subscription, for code outside React (the render loop). */
export const subscribeStage = subscribe

export function setStage(patch: Partial<StageState>) {
  let changed = false
  for (const k of Object.keys(patch) as (keyof StageState)[]) {
    if (stage[k] !== patch[k]) {
      ;(stage as Record<string, unknown>)[k] = patch[k]
      changed = true
    }
  }
  if (changed) listeners.forEach((l) => l())
}

/** Subscribe to one primitive slice of the store. */
export function useStage<T extends string | number | boolean>(select: (s: StageState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(stage),
    () => select(stage),
  )
}
