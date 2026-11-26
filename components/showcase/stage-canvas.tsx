"use client"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"
import { Suspense, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import type { Project } from "@/lib/portfolio-data"
import { showcaseProjects as projects } from "./order"
import { LAPTOP_BOX, LID_CLOSED, PHONE_BOX, useLaptop, usePhone } from "./devices"
import { deviceFor, stageModeFor } from "./logic"
import { accentFor, BASE_ACCENT } from "./palette"
import { canScroll, scrollScreen, showTexture, tickScreen } from "./screen-material"
import { useScreenTextures } from "./screens"
import { setStage, stage, subscribeStage } from "./store"

const FOV = 22
const CAM_Z = 20
/** Height of the view at the plane the devices sit on, in world units. */
const VIEW_H = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const damp = THREE.MathUtils.damp
const smooth = (t: number) => t * t * (3 - 2 * t)

const kindOf = (p: Project) => deviceFor(p.name)

/** The products each device shows, in page order. On the hero each device goes through its own list. */
const LAPTOP_STEPS = projects.map((p, i) => (kindOf(p) === "laptop" ? i : -1)).filter((i) => i >= 0)
const PHONE_STEPS = projects.map((p, i) => (kindOf(p) === "phone" ? i : -1)).filter((i) => i >= 0)
/** Seconds one product stays on a device screen in the hero. */
const HERO_HOLD = 3.6

/** A soft round patch of colour: the light behind a device, and the shadow under the laptop. */
function makeHaze(color: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float a = smoothstep(1.0, 0.0, length(vUv - 0.5) * 2.0);
        gl_FragColor = vec4(uColor, a * a * uAlpha);
        #include <colorspace_fragment>
      }`,
  })
}

/** Resting pose of each device for each part of the page: [tilt x, turn y, roll z]. */
const LAPTOP_POSE: [number, number, number] = [0.16, -0.3, 0]
/** On the hero the two devices stand together, so the laptop turns a little less. */
const LAPTOP_HERO_POSE: [number, number, number] = [0.14, -0.4, 0]
const PHONE_HERO_POSE: [number, number, number] = [0.02, -0.5, 0.05]
const PHONE_POSE: [number, number, number] = [0.04, -0.38, 0.03]

type Slot = { x: number; y: number; s: number }

/** Finds the layout box for a part of the page and converts it to a place and size in the scene. */
function useAnchors() {
  const cache = useRef<Record<string, HTMLElement | null>>({})
  return (mode: string, box: [number, number], maxScale: number, out: Slot): boolean => {
    let el = cache.current[mode]
    if (!el || !el.isConnected) {
      el = document.querySelector<HTMLElement>(`[data-stage="${mode}"]`)
      cache.current[mode] = el
    }
    if (!el) return false
    const r = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    if (r.width < 2 || r.height < 2) return false
    const wpp = VIEW_H / vh // world units per CSS pixel
    out.x = (r.left + r.width / 2 - vw / 2) * wpp
    out.y = -(r.top + r.height / 2 - vh / 2) * wpp
    out.s = Math.min((r.width * wpp) / box[0], (r.height * wpp) / box[1], maxScale)
    return r.bottom > -vh * 0.5 && r.top < vh * 1.5
  }
}

/** One device on the stage: where it is, how big, and how it glides when its box changes. */
type Motion = {
  mode: string | null // name of the layout box the device is in
  wait: boolean // it holds back until the other device has left the stage
  slot: Slot // where the box says it must be, now
  from: Slot // where it was when the box changed
  blend: number // 0..1 glide from `from` to `slot`
  show: number // 0..1 presence (scale)
  spin: number // extra turn that decays — the "turn" on a product change
  off: number // vertical shift while the device hands the stage to the other one
}
const newMotion = (): Motion => ({ mode: null, wait: false, slot: { x: 0, y: 0, s: 1 }, from: { x: 0, y: 0, s: 1 }, blend: 1, show: 0, spin: 0, off: 0 })

function Devices() {
  const laptop = useLaptop()
  const phone = usePhone()
  const { textures, version } = useScreenTextures(projects, kindOf)
  const invalidate = useThree((s) => s.invalidate)
  const anchor = useAnchors()

  const lm = useRef<Motion>(newMotion())
  const pm = useRef<Motion>(newMotion())
  const lid = useRef(LID_CLOSED)
  /** Seconds the hero has played: it decides which product each device shows there. */
  const heroTime = useRef(0)
  const lastStep = useRef(-1)
  const lastLaptopStep = useRef(0)
  const lastPhoneStep = useRef(projects.findIndex((p) => kindOf(p) === "phone"))
  const tmp = useMemo<Slot>(() => ({ x: 0, y: 0, s: 1 }), [])
  const glow = useMemo(() => [makeHaze(BASE_ACCENT.dark), makeHaze(BASE_ACCENT.dark)], [])
  const shade = useMemo(() => makeHaze("#000000"), [])
  const tintColor = useMemo(() => new THREE.Color(), [])
  const laptopGlow = useRef<THREE.Mesh>(null)
  const phoneGlow = useRef<THREE.Mesh>(null)
  useEffect(
    () => () => {
      glow.forEach((m) => m.dispose())
      shade.dispose()
    },
    [glow, shade],
  )
  const frames = useRef(0)
  /** How far each screen is scrolled now, 0..1. */
  const scroll = useRef({ laptop: 0, phone: 0 })

  // First screens, and again each time a screenshot finishes loading.
  useEffect(() => {
    showTexture(laptop.screen, textures[lastLaptopStep.current], true)
    if (lastPhoneStep.current >= 0) showTexture(phone.screen, textures[lastPhoneStep.current], true)
    invalidate()
  }, [laptop, phone, textures, version, invalidate])

  // Wake the render loop when anything it depends on changes.
  useEffect(() => {
    const wake = () => invalidate()
    // The page moves under a still pointer, so the "clickable" cursor must not stick.
    const onScroll = () => {
      document.documentElement.style.cursor = ""
      setStage({ tip: false })
      invalidate()
    }
    const off = subscribeStage(wake)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", wake)
    window.addEventListener("pointermove", wake, { passive: true })
    return () => {
      off()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", wake)
      window.removeEventListener("pointermove", wake)
    }
  }, [invalidate])

  /** Moves one device toward its box. Returns true while it still moves. */
  const drive = (
    m: Motion,
    otherShow: number, // how present the device that hands over to this one (or takes over from it) is
    side: -1 | 1,
    entry: number, // where it starts when it takes over from another device
    exit: number, // where it goes when another device takes over
    root: THREE.Group,
    mode: string,
    visible: boolean,
    box: [number, number],
    maxScale: number,
    pose: [number, number, number],
    dt: number,
    t: number,
  ) => {
    const has = visible && anchor(mode, box, maxScale, tmp)
    // The other device is still on stage: wait for it to clear before this one comes in.
    if (!has || otherShow <= 0.2) m.wait = false
    else if (m.show < 0.05) m.wait = true
    const waiting = m.wait
    if (has) {
      if (m.mode !== mode) {
        // New box: glide from the place the device is in now. A hidden device just appears there.
        if (m.show > 0.02 && m.mode !== null) {
          const k = smooth(m.blend)
          m.from.x += (m.slot.x - m.from.x) * k
          m.from.y += (m.slot.y - m.from.y) * k
          m.from.s += (m.slot.s - m.from.s) * k
          m.blend = 0
        } else m.blend = 1
        // It comes in from its own end when it takes over from the other device.
        if (m.show < 0.05) m.off = otherShow > 0.05 ? entry : 0
        m.mode = mode
      }
      m.slot.x = tmp.x
      m.slot.y = tmp.y
      m.slot.s = tmp.s
    }
    m.blend = Math.min(1, m.blend + dt / 0.9)
    m.show = damp(m.show, has && !waiting ? 1 : 0, has ? 5 : 8, dt)
    m.off = damp(m.off, waiting ? entry : !has ? exit : 0, 4.5, dt)
    m.spin = damp(m.spin, 0, 4.5, dt)
    if (!has && m.show < 0.004) {
      m.show = 0
      m.mode = null
    }

    const k = smooth(m.blend)
    const x = m.from.x + (m.slot.x - m.from.x) * k
    const y = m.from.y + (m.slot.y - m.from.y) * k
    const s = m.from.s + (m.slot.s - m.from.s) * k
    const pop = smooth(m.show)
    root.visible = m.show > 0
    // A slow float keeps the device alive while it rests.
    root.position.set(x, y + m.off - (1 - pop) * 0.6 + Math.sin(t * 0.9 + x) * 0.035 * s, 0)
    root.scale.setScalar(Math.max(1e-4, s * (0.6 + 0.4 * pop)))

    // A device that leaves turns away; one that arrives turns in.
    const [px, py] = stage.pointer
    const ry = pose[1] + m.spin - side * (1 - pop) * 1.1 + px * 0.1
    const rx = pose[0] + py * 0.06
    root.rotation.x = damp(root.rotation.x, rx, 5, dt)
    root.rotation.y = damp(root.rotation.y, ry, 5, dt)
    root.rotation.z = pose[2]

    return m.show > 0.004 || Math.abs(m.off) > 0.002
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const mode = stageModeFor(stage.section)
    const step = stage.step
    const stepKind = kindOf(projects[step] ?? projects[0])

    // Which product each screen shows. On the hero each device goes through its own products.
    const hero = mode === "hero"
    if (hero) {
      if (!stage.intro) heroTime.current += dt
      const turn = heroTime.current / HERO_HOLD
      lastLaptopStep.current = LAPTOP_STEPS[Math.floor(turn) % LAPTOP_STEPS.length] ?? 0
      // The phone changes half a beat after the laptop.
      if (PHONE_STEPS.length) lastPhoneStep.current = PHONE_STEPS[Math.floor(turn + 0.5) % PHONE_STEPS.length]
    } else if (mode === "work") {
      if (stepKind === "laptop") lastLaptopStep.current = step
      else lastPhoneStep.current = step
    }
    if (showTexture(laptop.screen, textures[lastLaptopStep.current])) scroll.current.laptop = 0
    if (lastPhoneStep.current >= 0 && showTexture(phone.screen, textures[lastPhoneStep.current])) scroll.current.phone = 0

    // A product change on the same device gives it a short turn.
    if (mode === "work" && lastStep.current !== step) {
      const dir = step > lastStep.current ? 1 : -1
      // Only a change on the same device turns it; a change of device is a handoff.
      const sameDevice = lastStep.current >= 0 && kindOf(projects[lastStep.current]) === stepKind
      if (sameDevice) (stepKind === "laptop" ? lm : pm).current.spin = -0.5 * dir
      lastStep.current = step
    }

    // On the hero the laptop and the phone stand together. In Work one device shows at a time.
    const laptopOn = hero || (mode === "work" && stepKind === "laptop")
    const phoneOn = (hero && PHONE_STEPS.length > 0) || (mode === "work" && stepKind === "phone")
    // Devices hand over along the page: whatever leaves goes the way the page moves.
    const up = VIEW_H * 0.42
    const L = lm.current
    const P = pm.current
    let busy = drive(L, hero ? 0 : P.show, -1, P.show > 0.05 ? up : -up, phoneOn ? up : 0, laptop.root, hero ? "hero" : "work", laptopOn, LAPTOP_BOX, 1.5, hero ? LAPTOP_HERO_POSE : LAPTOP_POSE, dt, t)
    busy = drive(P, hero ? 0 : L.show, 1, -up, laptopOn ? -up : 0, phone.root, hero ? "hero-phone" : "work", phoneOn, PHONE_BOX, 2.8, hero ? PHONE_HERO_POSE : PHONE_POSE, dt, t) || busy
    // On the hero the phone stands in front of the laptop.
    const phoneZ = hero ? 1.6 : 0
    phone.root.userData.z = damp((phone.root.userData.z as number | undefined) ?? 0, phoneZ, 4, dt)
    phone.root.position.z = phone.root.userData.z
    if (Math.abs(phone.root.userData.z - phoneZ) > 0.002) busy = true
    // The hero plays by itself: the screens change and the devices float.
    if (hero && (L.show > 0 || P.show > 0)) busy = true
    const dark = stage.dark

    // The light behind each device stays flat to the camera and follows it.
    const tint = accentFor(stage.section, step, dark)
    const follow = (mesh: THREE.Mesh | null, mat: THREE.ShaderMaterial, root: THREE.Group, m: Motion, size: number, color = tint) => {
      if (!mesh) return
      mesh.visible = m.show > 0
      mesh.position.set(root.position.x, root.position.y, -3)
      mesh.scale.setScalar(root.scale.x * size)
      // The light glides to the colour of the product on screen.
      mat.uniforms.uColor.value.lerp(tintColor.set(color), 1 - Math.exp(-dt * 3))
      mat.uniforms.uAlpha.value = smooth(m.show) * (dark ? 0.42 : 0.16)
      mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    }
    // On the hero each light takes the colour of the product on its own screen.
    follow(laptopGlow.current, glow[0], laptop.root, lm.current, 8.5, hero ? projects[lastLaptopStep.current].color : tint)
    follow(phoneGlow.current, glow[1], phone.root, pm.current, 4.2, hero && lastPhoneStep.current >= 0 ? projects[lastPhoneStep.current].color : tint)
    shade.uniforms.uAlpha.value = dark ? 0.6 : 0.3

    // Lid: opens when the laptop arrives, closes as it leaves.
    const lidTarget = laptopOn && L.show > 0.3 ? 0 : LID_CLOSED
    lid.current = damp(lid.current, lidTarget, 3.2, dt)
    if (laptop.pivot) laptop.pivot.rotation.x = lid.current
    if (Math.abs(lid.current - lidTarget) > 0.002) busy = true

    // The product's page scrolls inside its screen. In Work the visitor's own scroll
    // moves it (after a short hold at the top).
    const through = THREE.MathUtils.smoothstep(stage.stepProgress, 0.34, 0.96)
    // On the hero the page moves down a little by itself while its product is on screen.
    const drift = hero ? 0.3 * ((heroTime.current / HERO_HOLD) % 1) : through
    const wantLaptop = !canScroll(laptop.screen) ? 0 : laptopOn ? drift : 0
    const wantPhone = canScroll(phone.screen) && phoneOn && !hero ? through : 0
    const sc = scroll.current
    sc.laptop = damp(sc.laptop, wantLaptop, 4, dt)
    sc.phone = damp(sc.phone, wantPhone, 4, dt)
    scrollScreen(laptop.screen, sc.laptop)
    scrollScreen(phone.screen, sc.phone)
    if (Math.abs(sc.laptop - wantLaptop) > 0.0005 || Math.abs(sc.phone - wantPhone) > 0.0005) busy = true

    busy = tickScreen(laptop.screen, dt) || busy
    busy = tickScreen(phone.screen, dt) || busy

    // The first frames draw the devices; after that the CSS placeholders may go.
    if (frames.current < 3 && ++frames.current === 3) setStage({ ready: true })
    if (busy || frames.current < 3) invalidate()
  })

  // A click on the device in front opens the live product.
  const linkOf = (kind: "laptop" | "phone") => {
    const mode = stageModeFor(stage.section)
    if (mode !== "work") return undefined
    const i = kind === "laptop" ? lastLaptopStep.current : lastPhoneStep.current
    if (i !== stage.step) return undefined
    return projects[i]?.links.demo
  }
  const hit = (kind: "laptop" | "phone") => ({
    onClick: (e: { nativeEvent: MouseEvent }) => {
      const t = e.nativeEvent.target as HTMLElement | null
      if (t?.closest("a, button, summary")) return // the click was for the page, not the device
      const url = linkOf(kind)
      if (url) window.open(url, "_blank", "noopener,noreferrer")
    },
    onPointerMove: () => {
      const link = !!linkOf(kind)
      document.documentElement.style.cursor = link ? "pointer" : ""
      setStage({ tip: link })
    },
    onPointerOut: () => {
      document.documentElement.style.cursor = ""
      setStage({ tip: false })
    },
  })
  useEffect(
    () => () => {
      document.documentElement.style.cursor = ""
    },
    [],
  )

  return (
    <>
      <mesh ref={laptopGlow} material={glow[0]} renderOrder={-2} visible={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={phoneGlow} material={glow[1]} renderOrder={-2} visible={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <primitive object={laptop.root}>
        <mesh material={shade} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.03, 0.15]} renderOrder={-1}>
          <planeGeometry args={[6.6, 5]} />
        </mesh>
        <mesh position={[0, -0.1, 0]} {...hit("laptop")}>
          <boxGeometry args={[3.2, 2.1, 2.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </primitive>
      <primitive object={phone.root}>
        <mesh {...hit("phone")}>
          <boxGeometry args={[0.8, 1.55, 0.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </primitive>
    </>
  )
}

/** Tells the page when WebGL is lost, so the CSS device frames come back. */
function ContextGuard() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    const lost = (e: Event) => {
      e.preventDefault()
      setStage({ failed: true, ready: false })
    }
    el.addEventListener("webglcontextlost", lost)
    return () => el.removeEventListener("webglcontextlost", lost)
  }, [gl])
  return null
}

export default function StageCanvas() {
  const source = useRef<HTMLElement | null>(null)
  if (typeof document !== "undefined" && !source.current) source.current = document.querySelector<HTMLElement>(".s-root")
  const small = typeof window !== "undefined" && window.innerWidth < 768

  // The stage is unmounted when the page leaves; a later visit starts clean.
  useEffect(() => () => setStage({ ready: false }), [])

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, small ? 1.5 : 2]}
      camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={source.current ?? undefined}
      eventPrefix="client"
      style={{ pointerEvents: "none" }}
    >
      <ContextGuard />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 7, 6]} intensity={1.5} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.8} form="rect" position={[0, 6, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 10, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} form="rect" position={[-7, 2, 5]} rotation={[0, -Math.PI / 3, 0]} scale={[9, 7, 1]} color="#e8eefc" />
        <Lightformer intensity={1.0} form="rect" position={[7, 2, 3]} rotation={[0, Math.PI / 2.4, 0]} scale={[8, 6, 1]} color="#ffffff" />
        <Lightformer intensity={0.6} form="rect" position={[0, 2, -8]} rotation={[0, Math.PI, 0]} scale={[12, 6, 1]} color="#c9d4e6" />
      </Environment>
      <Suspense fallback={null}>
        <Devices />
      </Suspense>
    </Canvas>
  )
}
