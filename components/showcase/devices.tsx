"use client"
import { useGLTF } from "@react-three/drei"
import { useMemo } from "react"
import * as THREE from "three"
import { createScreenMaterial } from "./screen-material"

export const LAPTOP_URL = "/models/macbook.glb"
export const PHONE_URL = "/models/phone.glb"

const LID_NODE = "VCQqxpxkUlzqcJI_62" // the lid sub-assembly of the MacBook model
const SCREEN_MESH = "Object_123" // its built-in display
export const LID_CLOSED = 1.78 // radians; 0 is open

// Sizes in scene units: the laptop's footprint and the phone's height.
const LAPTOP_SIZE = 3.2
/** Share of the display mesh that is picture, not bezel: [width, height]. */
const LAPTOP_BEZEL: [number, number] = [0.972, 0.955]
const LAPTOP_LIFT = 0.012
const PHONE_SIZE = 1.5
const PHONE_SCREEN_POS: [number, number, number] = [0, 0.76, 0.09]
const PHONE_SCREEN: [number, number] = [0.675, 1.455]

/** Space each device needs, in its own units — used to fit it into its box on the page. */
export const LAPTOP_BOX: [number, number] = [4.2, 2.7]
export const PHONE_BOX: [number, number] = [1.25, 1.85]

function prepare(object: THREE.Object3D) {
  object.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    const mat = m.material as THREE.MeshStandardMaterial
    // Calm the aluminium: a soft sheen reads cleaner than mirror hotspots.
    if (mat?.isMeshStandardMaterial && mat.metalness > 0.3) {
      const soft = mat.clone()
      soft.roughness = Math.min(1, soft.roughness + 0.35)
      soft.metalness = Math.min(soft.metalness, 0.7)
      m.material = soft
    }
  })
}

export type LaptopRig = { root: THREE.Group; pivot: THREE.Object3D | null; screen: THREE.ShaderMaterial }

/** The MacBook, centred on its own middle, with the lid on a hinge and a screen that follows the lid. */
export function useLaptop(): LaptopRig {
  const { scene } = useGLTF(LAPTOP_URL)
  return useMemo(() => {
    const object = scene.clone(true)
    object.updateWorldMatrix(true, true)

    let pivot: THREE.Object3D | null = null
    const lid = object.getObjectByName(LID_NODE)
    if (lid) {
      const lb = new THREE.Box3().setFromObject(lid)
      pivot = new THREE.Group()
      pivot.position.set(0, lb.min.y, lb.max.z) // hinge line: bottom-rear edge of the lid
      object.add(pivot)
      pivot.attach(lid)
    }
    const builtIn = object.getObjectByName(SCREEN_MESH) as THREE.Mesh | undefined
    if (builtIn) builtIn.material = new THREE.MeshBasicMaterial({ color: "#000000" })
    prepare(object)

    const box = new THREE.Box3().setFromObject(object)
    const s = box.getSize(new THREE.Vector3())
    const c = box.getCenter(new THREE.Vector3())
    object.position.set(-c.x, -box.min.y, -c.z)
    const scaled = new THREE.Group()
    scaled.add(object)
    scaled.scale.setScalar(LAPTOP_SIZE / Math.max(s.x, s.z))

    // Lay the screen plane on the model's own display: same centre, same lean, inside the bezel.
    scaled.updateMatrixWorld(true)
    const size: [number, number] = [2.9, 1.9]
    const centre = new THREE.Vector3(0, 1.15, -1.1)
    let lean = -0.35
    if (builtIn) {
      const d = new THREE.Box3().setFromObject(builtIn)
      const rise = d.max.y - d.min.y
      const run = d.max.z - d.min.z
      lean = -Math.atan2(run, rise)
      size[0] = (d.max.x - d.min.x) * LAPTOP_BEZEL[0]
      size[1] = Math.hypot(rise, run) * LAPTOP_BEZEL[1]
      d.getCenter(centre)
    }
    const screen = createScreenMaterial(size, 0.04)
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(...size), screen)
    plane.rotation.set(lean, 0, 0)
    // Lift it a hair off the glass, along the display's normal, so the two do not fight.
    plane.position.copy(centre).add(new THREE.Vector3(0, -Math.sin(lean), Math.cos(lean)).multiplyScalar(LAPTOP_LIFT))

    const body = new THREE.Group()
    body.add(scaled, plane)
    body.updateMatrixWorld(true)
    // Hang the screen on the hinge, so it closes with the lid.
    if (pivot) pivot.attach(plane)
    body.position.y = -1.0 // centre the open laptop on the rig origin

    const root = new THREE.Group()
    root.add(body)
    return { root, pivot, screen }
  }, [scene])
}

export type PhoneRig = { root: THREE.Group; screen: THREE.ShaderMaterial }

/** The phone, upright, centred on its own middle. */
export function usePhone(): PhoneRig {
  const { scene } = useGLTF(PHONE_URL)
  return useMemo(() => {
    const object = scene.clone(true)
    object.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = m.material as THREE.MeshStandardMaterial
      // The model's display glows white; make it black glass under our screen.
      if (mat?.emissive && mat.emissive.r + mat.emissive.g + mat.emissive.b > 1.2) {
        const b = mat.clone()
        b.emissive.setRGB(0, 0, 0)
        b.emissiveIntensity = 0
        b.color.setRGB(0, 0, 0)
        m.material = b
      }
    })
    const box = new THREE.Box3().setFromObject(object)
    const s = box.getSize(new THREE.Vector3())
    const c = box.getCenter(new THREE.Vector3())
    object.position.set(-c.x, -box.min.y, -c.z)
    const scaled = new THREE.Group()
    scaled.add(object)
    scaled.scale.setScalar(PHONE_SIZE / Math.max(s.x, s.y, s.z))

    const screen = createScreenMaterial(PHONE_SCREEN, 0.085)
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(...PHONE_SCREEN), screen)
    plane.position.set(...PHONE_SCREEN_POS)

    const body = new THREE.Group()
    body.add(scaled, plane)
    body.position.y = -PHONE_SIZE / 2

    const root = new THREE.Group()
    root.add(body)
    return { root, screen }
  }, [scene])
}
