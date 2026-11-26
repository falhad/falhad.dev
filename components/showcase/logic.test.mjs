import test from "node:test"
import assert from "node:assert/strict"
import * as L from "./logic.ts"

test("deviceFor: mobile products use the phone, all others the laptop", () => {
  assert.equal(L.deviceFor("QMenu"), "phone")
  assert.equal(L.deviceFor("Sipan"), "phone")
  assert.equal(L.deviceFor("Biratex"), "phone")
  assert.equal(L.deviceFor("aiassist.chat"), "laptop")
  assert.equal(L.deviceFor("something new"), "laptop")
})

test("stepFromProgress: clamps and never leaves the range", () => {
  assert.equal(L.stepFromProgress(0, 7), 0)
  assert.equal(L.stepFromProgress(0.999, 7), 6)
  assert.equal(L.stepFromProgress(1, 7), 6)
  assert.equal(L.stepFromProgress(-0.2, 7), 0)
  assert.equal(L.stepFromProgress(1.4, 7), 6)
  assert.equal(L.stepFromProgress(0.5, 7), 3)
  assert.equal(L.stepFromProgress(NaN, 7), 0)
  assert.equal(L.stepFromProgress(0.5, 0), 0)
})

test("muscatTime: 24 h clock in Asia/Muscat (UTC+4)", () => {
  assert.equal(L.muscatTime(new Date("2026-01-01T09:02:00Z")), "13:02")
  assert.equal(L.muscatTime(new Date("2026-01-01T21:30:00Z")), "01:30")
})

test("parseStat: splits the number from its suffix", () => {
  assert.deepEqual(L.parseStat("14+"), { num: 14, suffix: "+" })
  assert.deepEqual(L.parseStat("40%"), { num: 40, suffix: "%" })
  assert.deepEqual(L.parseStat("∞"), { num: null, suffix: "∞" })
})

test("hostLabel: strips protocol, www and the trailing slash", () => {
  assert.equal(L.hostLabel("https://biratex.com/en/"), "biratex.com/en")
  assert.equal(L.hostLabel("https://www.aiassist.chat"), "aiassist.chat")
})

test("stageModeFor: devices show only in hero, work and contact", () => {
  assert.equal(L.stageModeFor("top"), "hero")
  assert.equal(L.stageModeFor("work"), "work")
  assert.equal(L.stageModeFor("contact"), "end")
  for (const id of ["about", "experience", "skills", "nope"]) assert.equal(L.stageModeFor(id), "away")
})

test("orderForShowcase: laptop products first, phone products last, order kept", () => {
  const names = ["a", "Biratex", "b", "QMenu", "c", "Sipan"].map((name) => ({ name }))
  assert.deepEqual(L.orderForShowcase(names).map((p) => p.name), ["a", "b", "c", "Biratex", "QMenu", "Sipan"])
  assert.deepEqual(L.orderForShowcase([]), [])
})
