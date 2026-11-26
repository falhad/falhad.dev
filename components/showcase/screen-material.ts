import * as THREE from "three"

/**
 * How a screen texture maps to the screen plane. A texture can be taller than
 * the plane: then the plane shows a window of it, and the window scrolls.
 *  - `win`: height of the window, as a part of the texture height (1 = no scroll).
 *  - `bar`: height of the fixed top bar (browser bar), as a part of the plane height.
 *  - `max`: longest scroll, as a part of the texture height.
 */
export type ScreenWindow = { win: number; bar: number; max: number }
const FULL: ScreenWindow = { win: 1, bar: 0, max: 0 }

const windowOf = (t: THREE.Texture): ScreenWindow => (t.userData.window as ScreenWindow | undefined) ?? FULL
const setWindow = (v: THREE.Vector3, w: ScreenWindow) => v.set(w.win, w.bar, w.max)

/**
 * The material of a device screen. It cross-fades from texture A to texture B,
 * scrolls a tall texture under its fixed top bar, and rounds the corners.
 */
export function createScreenMaterial(size: [number, number], radius: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: {
      uA: { value: null },
      uB: { value: null },
      uMix: { value: 0 },
      uWinA: { value: new THREE.Vector3(1, 0, 0) },
      uWinB: { value: new THREE.Vector3(1, 0, 0) },
      uScrollA: { value: 0 },
      uScrollB: { value: 0 },
      uSize: { value: new THREE.Vector2(size[0], size[1]) },
      uRadius: { value: radius },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uA;
      uniform sampler2D uB;
      uniform float uMix;
      uniform vec3 uWinA;
      uniform vec3 uWinB;
      uniform float uScrollA;
      uniform float uScrollB;
      uniform vec2 uSize;
      uniform float uRadius;
      varying vec2 vUv;

      // w = (window height, fixed bar height, longest scroll). Rows under the bar scroll; the bar stays.
      vec2 window(vec2 uv, vec3 w, float scroll) {
        float v = 1.0 - uv.y;
        float row = v * w.x + step(w.y, v) * scroll * w.z;
        return vec2(uv.x, 1.0 - row);
      }

      void main() {
        // The new screen wipes in from the left. At the edge of the wipe the picture
        // splits into its colours for a moment, like a signal that locks on.
        float m = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - vUv.x * 0.6, 0.0, 1.0));
        float edge = m * (1.0 - m) * 4.0;
        vec2 shift = vec2(edge * 0.022, 0.0);
        vec2 ua = window(vUv, uWinA, uScrollA);
        vec2 ub = window(vUv, uWinB, uScrollB);
        vec3 a = vec3(texture2D(uA, ua + shift).r, texture2D(uA, ua).g, texture2D(uA, ua - shift).b);
        vec3 b = vec3(texture2D(uB, ub - shift).r, texture2D(uB, ub).g, texture2D(uB, ub + shift).b);
        vec3 col = mix(a, b, m) + edge * 0.1;

        vec2 p = (vUv - 0.5) * uSize;
        vec2 q = abs(p) - uSize * 0.5 + uRadius;
        float d = length(max(q, 0.0)) - uRadius;
        float aa = fwidth(d);
        float alpha = 1.0 - smoothstep(-aa, aa, d);

        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  })
}

/** The fade is done (or skipped): A becomes what B was. */
function settle(mat: THREE.ShaderMaterial) {
  const u = mat.uniforms
  u.uA.value = u.uB.value
  u.uWinA.value.copy(u.uWinB.value)
  u.uScrollA.value = u.uScrollB.value
  u.uMix.value = 0
}

/**
 * Starts a cross-fade to `tex`. Returns true if a new screen started (its
 * scroll starts at the top). Does nothing if that texture already shows or is on its way.
 */
export function showTexture(mat: THREE.ShaderMaterial, tex: THREE.Texture, instant = false): boolean {
  const u = mat.uniforms
  if (u.uA.value === null || instant) {
    const same = u.uB.value === tex
    u.uB.value = tex
    setWindow(u.uWinB.value, windowOf(tex))
    if (!same) u.uScrollB.value = 0
    settle(mat)
    return !same
  }
  if (u.uB.value === tex) {
    // The same texture can change size when its screenshot arrives.
    setWindow(u.uWinB.value, windowOf(tex))
    if (u.uA.value === tex) u.uWinA.value.copy(u.uWinB.value)
    return false
  }
  // A fade that is past the middle finishes at once, so the next one starts from what the eye sees.
  if (u.uMix.value > 0.5) settle(mat)
  u.uB.value = tex
  setWindow(u.uWinB.value, windowOf(tex))
  u.uScrollB.value = 0
  u.uMix.value = 0
  return true
}

/** Sets how far the current screen is scrolled, 0..1. */
export function scrollScreen(mat: THREE.ShaderMaterial, value: number) {
  const u = mat.uniforms
  u.uScrollB.value = value
  if (u.uA.value === u.uB.value) u.uScrollA.value = value
}

/** True if the current screen is taller than the device and can scroll. */
export function canScroll(mat: THREE.ShaderMaterial): boolean {
  return mat.uniforms.uWinB.value.z > 0.001
}

/** Advances the cross-fade. Call once per frame. Returns true while a fade runs. */
export function tickScreen(mat: THREE.ShaderMaterial, dt: number): boolean {
  const u = mat.uniforms
  if (u.uA.value === u.uB.value) return false
  u.uMix.value = Math.min(1, u.uMix.value + dt / 0.55)
  if (u.uMix.value >= 1) {
    settle(mat)
    return false
  }
  return true
}
