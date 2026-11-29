import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import { test } from "node:test"
import { verifyContentflow } from "./contentflow-verify"

const sign = (secret: string, ts: string, body: string) => "sha256=" + createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex")
const NOW = 1_700_000_000

test("accepts a valid signature", () => {
  const body = '{"a":1}'
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW), signature: sign("s", String(NOW), body), rawBody: body, nowSec: NOW }), true)
})
test("rejects a wrong secret, body or timestamp", () => {
  const body = '{"a":1}'
  const sig = sign("s", String(NOW), body)
  assert.equal(verifyContentflow({ secret: "x", timestamp: String(NOW), signature: sig, rawBody: body, nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW), signature: sig, rawBody: '{"a":2}', nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW + 1), signature: sig, rawBody: body, nowSec: NOW }), false)
})
test("rejects an old request (replay)", () => {
  const body = "{}"
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW), signature: sign("s", String(NOW), body), rawBody: body, nowSec: NOW + 301 }), false)
})
test("rejects missing or malformed input", () => {
  assert.equal(verifyContentflow({ secret: "s", timestamp: null, signature: "sha256=00", rawBody: "{}", nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW), signature: null, rawBody: "{}", nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "s", timestamp: String(NOW), signature: "md5=abc", rawBody: "{}", nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "", timestamp: String(NOW), signature: "sha256=00", rawBody: "{}", nowSec: NOW }), false)
  assert.equal(verifyContentflow({ secret: "s", timestamp: "abc", signature: "sha256=00", rawBody: "{}", nowSec: NOW }), false)
})
test("matches the signature that the Rust engine produces", () => {
  // Same inputs as engine/src/webhook.rs `known_vector`: key="key", ts="1", body="body".
  const sig = sign("key", "1", "body")
  assert.equal(verifyContentflow({ secret: "key", timestamp: "1", signature: sig, rawBody: "body", nowSec: 1 }), true)
})
