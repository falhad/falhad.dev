"use client"
import { useEffect, useRef } from "react"
import { accentFor, DEEP, rgb } from "./palette"
import { stage } from "./store"

/** The canvas is drawn at this part of the screen size. Smoke has no fine detail, so this is enough. */
const SCALE = 0.34

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform vec2 uPtr;
uniform vec3 uA;
uniform vec3 uB;
uniform float uGain;
uniform float uSolid;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(asp, 1.0);
  float t = uTime * 0.045;

  // Smoke: noise that is bent by more noise. The page scroll pushes it up.
  vec2 q = vec2(fbm(p * 1.25 + vec2(0.0, t + uScroll)), fbm(p * 1.25 + vec2(5.2, -t)));
  vec2 r = vec2(fbm(p * 1.05 + q * 1.9 + vec2(1.7, 9.2) + t * 0.6), fbm(p * 1.05 + q * 1.9 + vec2(8.3, 2.8) - t * 0.4));
  float f = fbm(p + r * 2.1);
  float g = fbm(p * 0.85 - r * 1.6 + 3.1);

  // The accent gathers on the right, where the devices are. The deep colour stays low and left.
  float a = smoothstep(0.38, 0.86, f + 0.22 * (uv.x - 0.45) + 0.1 * (uv.y - 0.5));
  float b = smoothstep(0.42, 0.9, g + 0.2 * (0.5 - uv.x) + 0.16 * (0.45 - uv.y));

  // A soft light follows the pointer.
  vec2 d = (uv - uPtr) * vec2(asp, 1.0);
  float l = exp(-dot(d, d) * 7.0);

  float wa = (a * 0.5 + l * 0.2) * uGain;
  float wb = b * 0.42 * uGain;
  vec3 col = uA * wa + uB * wb;
  // Dark page: the colour is added as light. Light page: it lies on the page as a wash.
  float alpha = clamp((wa + wb) * uSolid, 0.0, 1.0);
  gl_FragColor = vec4(col * mix(1.0, 0.9, uSolid), alpha);
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

/**
 * The living background: slow coloured smoke behind the page. It takes the
 * colour of the product on screen and a soft light follows the pointer. It is
 * its own small canvas, so it can move all the time while the 3D devices draw
 * only when they change.
 */
export default function Aurora({ animate }: { animate: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" })
    if (!gl) return

    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "p")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = { res: u("uRes"), time: u("uTime"), scroll: u("uScroll"), ptr: u("uPtr"), a: u("uA"), b: u("uB"), gain: u("uGain"), solid: u("uSolid") }

    const resize = () => {
      const w = Math.max(2, Math.round(window.innerWidth * SCALE))
      const h = Math.max(2, Math.round(window.innerHeight * SCALE))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    resize()
    window.addEventListener("resize", resize)

    // The values the eye sees. They glide toward the values the page asks for.
    const first = rgb(accentFor(stage.section, stage.step, stage.dark))
    const col = [...first]
    const deep = [...rgb(stage.dark ? DEEP.dark : DEEP.light)]
    const ptr = [0.7, 0.6]
    let solid = stage.dark ? 0 : 1
    let gain = 0
    let raf = 0
    let last = performance.now()
    const start = last

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const k = animate ? 1 - Math.exp(-dt * 2.2) : 1
      const want = rgb(accentFor(stage.section, stage.step, stage.dark))
      const wantDeep = rgb(stage.dark ? DEEP.dark : DEEP.light)
      for (let i = 0; i < 3; i++) {
        col[i] += (want[i] - col[i]) * k
        deep[i] += (wantDeep[i] - deep[i]) * k
      }
      ptr[0] += ((stage.pointer[0] + 1) / 2 - ptr[0]) * k
      ptr[1] += ((1 - stage.pointer[1]) / 2 - ptr[1]) * k
      solid += ((stage.dark ? 0 : 1) - solid) * k
      // Stronger at the two ends of the page (hero and contact), calmer where the visitor reads.
      const loud = stage.section === "top" || stage.section === "contact" || stage.section === "work"
      const wantGain = (stage.dark ? 1 : 0.5) * (loud ? 1 : 0.55)
      gain += (wantGain - gain) * (animate ? 1 - Math.exp(-dt * 1.4) : 1)

      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.time, animate ? (now - start) / 1000 : 12)
      gl.uniform1f(U.scroll, stage.pageProgress * 2.4)
      gl.uniform2f(U.ptr, ptr[0], ptr[1])
      gl.uniform3f(U.a, col[0], col[1], col[2])
      gl.uniform3f(U.b, deep[0], deep[1], deep[2])
      gl.uniform1f(U.gain, gain)
      gl.uniform1f(U.solid, solid)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.dataset.on = "true"
      if (animate) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    // Without motion the picture is still, but it must follow the theme and the product.
    let poll = 0
    if (!animate) poll = window.setInterval(() => requestAnimationFrame(draw), 600)

    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(poll)
      window.removeEventListener("resize", resize)
      // The canvas lives on when the mode changes, so the context must stay: free only what this run made.
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [animate])

  return <canvas ref={ref} className="s-aurora" aria-hidden />
}
