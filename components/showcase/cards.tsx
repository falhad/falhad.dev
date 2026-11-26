"use client"
import { useEffect, useMemo } from "react"
import * as THREE from "three"
import { createScreenMaterial, showTexture } from "./screen-material"

/** Cards in the stack: the front one plus the screens behind it. */
export const CARD_COUNT = 5
/** Space the stack needs, in its own units — used to fit it into its box on the page. */
export const CARD_BOX: [number, number] = [4.3, 3.1]

const CARD_W = 2.2
const CARD_H = (CARD_W * 1018) / 1600 // the aspect of a laptop-sized screen texture
const RIM = 0.05

export type CardItem = { group: THREE.Group; face: THREE.ShaderMaterial }
export type CardRig = { root: THREE.Group; items: CardItem[] }

/**
 * A stack of floating screens, each a flat card with a thin dark rim. They stand
 * in for the laptop on the hero and contact parts of the page. The page code
 * moves the cards (fan out, gather) and chooses what each face shows.
 */
export function useCards(): CardRig {
  const rig = useMemo(() => {
    const rimTex = new THREE.DataTexture(new Uint8Array([20, 23, 34, 255]), 1, 1)
    rimTex.colorSpace = THREE.SRGBColorSpace
    rimTex.needsUpdate = true

    const root = new THREE.Group()
    const items: CardItem[] = Array.from({ length: CARD_COUNT }, (_, i) => {
      const group = new THREE.Group()
      const rim = createScreenMaterial([CARD_W + RIM * 2, CARD_H + RIM * 2], 0.115)
      showTexture(rim, rimTex, true)
      const face = createScreenMaterial([CARD_W, CARD_H], 0.095)

      const back = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W + RIM * 2, CARD_H + RIM * 2), rim)
      const front = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), face)
      front.position.z = 0.004
      // Transparent meshes sort by this first: the front card draws last, over the others.
      back.renderOrder = (CARD_COUNT - i) * 2
      front.renderOrder = back.renderOrder + 1
      group.add(back, front)
      root.add(group)
      return { group, face }
    })
    return { root, items, rimTex }
  }, [])

  useEffect(
    () => () => {
      rig.rimTex.dispose()
      rig.items.forEach((it) => {
        it.face.dispose()
        it.group.traverse((o) => {
          const m = o as THREE.Mesh
          if (m.isMesh) {
            m.geometry.dispose()
            if (m.material !== it.face) (m.material as THREE.Material).dispose()
          }
        })
      })
    },
    [rig],
  )

  return rig
}

/**
 * Lays the cards out. `spread` 1 fans them into a diagonal stack, 0 gathers them
 * behind the front card; `pointer` (-1..1) shifts each card by its depth.
 */
export function layoutCards(rig: CardRig, spread: number, gather: number, pointer: [number, number], t: number) {
  const n = rig.items.length
  const dx = 0.44
  const dy = 0.31
  const dz = 0.55
  rig.items.forEach((it, i) => {
    const g = it.group
    // Centre the fan on its middle, so it grows out of one point.
    const mid = (n - 1) / 2
    const k = (i - mid) * spread
    const depth = i * spread
    const float = Math.sin(t * 0.8 + i * 1.3) * 0.045 * (0.4 + 0.6 * spread)
    g.position.set(k * dx - pointer[0] * 0.1 * depth, k * dy + float + pointer[1] * 0.05 * depth, -depth * dz - i * 0.02)
    g.rotation.set(0, 0, -k * 0.018)
    // The front card grows as the others gather behind it.
    g.scale.setScalar(i === 0 ? 1 + 0.55 * gather : 1 - i * 0.03 * spread)
  })
}
