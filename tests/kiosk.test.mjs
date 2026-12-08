import assert from "node:assert/strict"
import test from "node:test"
import { kioskOrigin, pingDevice, triggerAction } from "../lib/kioskClient.ts"
import { createRequestSlot } from "../lib/requestSlot.ts"

test("host input accepts kiosk address and optional port", () => {
  assert.equal(kioskOrigin("  kiosk.local:8088  "), "http://kiosk.local:8088")
  assert.equal(kioskOrigin("192.0.2.10"), "http://192.0.2.10")
  assert.equal(kioskOrigin("[2001:db8::1]:8088"), "http://[2001:db8::1]:8088")
  for (const value of ["", "http://localhost", "kiosk.local/path", "user@kiosk.local", "x#y", "x?y", "x:99999"]) {
    assert.throws(() => kioskOrigin(value), /host/)
  }
})

test("discarded requests cannot finish a newer request", () => {
  const slot = createRequestSlot()
  const old = slot.begin()
  assert.equal(slot.begin(), null)
  slot.cancel()
  assert.equal(old.signal.aborted, true)
  const next = slot.begin()
  assert.equal(old.isCurrent(), false)
  assert.equal(old.finish(), false)
  assert.equal(slot.busy, true)
  assert.equal(next.finish(), true)
  assert.equal(slot.busy, false)
})

test("ping targets only the selected device and propagates cancellation", async (t) => {
  const abort = new AbortController()
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "http://kiosk.test:8088/api/health")
    assert.equal(options.method, "GET")
    assert.equal(options.redirect, "error")
    abort.abort()
    assert.equal(options.signal.aborted, true)
    throw options.signal.reason
  })
  await assert.rejects(pingDevice("kiosk.test:8088", abort.signal), { name: "AbortError" })
})

test("action accepts empty success and reports non-JSON failures without response text", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "http://kiosk.test/api/trigger")
    assert.equal(options.method, "POST")
    assert.equal(options.redirect, "error")
    assert.deepEqual(JSON.parse(options.body), { action: "START_BUY_SIM" })
    return new Response(null, { status: 204 })
  })
  await triggerAction("kiosk.test")
  mock.mock.mockImplementation(async () => new Response("Gateway failure", { status: 502 }))
  await assert.rejects(triggerAction("kiosk.test"), { message: "HTTP 502" })
})
