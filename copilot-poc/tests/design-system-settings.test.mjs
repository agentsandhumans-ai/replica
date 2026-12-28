// Real Worker settings route, signed-in on the in-memory seat. No GitHub or Copilot requests.
import test from "node:test"
import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import { startSeat, seatHarnessUnavailable } from "./seat-harness.mjs"

const origin = "https://example.test"
const login = "adapter-tester"
const secret = "offline-test-session-secret"
const uid = 42
const endpoint = "/api/customize/design-system"
const system = (items) => items.find((item) => item.kind === "env" && item.name === "DESIGN_SYSTEM")

async function fixture(t) {
  // Fail closed if an unexpected path tries to contact a provider. Only the fake container loopback is allowed.
  const fetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input)
    assert.equal(
      url.hostname,
      "127.0.0.1",
      "offline fixture may only call the fake local Copilot container",
    )
    assert.equal(url.protocol, "http:")
    return fetch(input, init)
  }
  t.after(() => {
    globalThis.fetch = fetch
  })
  const harness = await startSeat()
  const { worker, seat } = harness
  t.after(harness.stop)
  // Seed authenticated-session data without invoking sign-in (which can consult GitHub).
  const generation = "offline-test-session-generation"
  await seat.ctx.storage.put({
    "github-id": uid,
    "session-generation": generation,
    "last-active": Date.now(),
    "signed-in-until": Date.now() + 3600_000,
  })
  const signedCookie = (overrides = {}) => {
    const body = Buffer.from(
      JSON.stringify({
        l: login,
        i: uid,
        g: generation,
        e: Date.now() + 3600_000,
        ...overrides,
      }),
    ).toString("base64url")
    const sig = createHmac("sha256", secret).update(body).digest("base64url")
    return `cps=${body}.${sig}`
  }
  const cookie = signedCookie()
  const env = {
    SESSION_SECRET: secret,
    ALLOWED_LOGINS: login,
    COPILOT_SEAT: {
      getByName: (name) => {
        assert.equal(name, `seat:${login}`)
        return seat
      },
    },
  }
  const request = (body, options = {}) => {
    const method = options.method ?? "PUT"
    const headers = { "content-type": "application/json" }
    if (options.cookie !== null) headers.cookie = options.cookie ?? cookie
    if (options.origin !== null) headers.origin = options.origin ?? origin
    return worker.fetch(
      new Request(origin + (options.base ?? "") + (options.path ?? endpoint), {
        method,
        headers,
        ...(method === "GET" || method === "HEAD"
          ? {}
          : {
              body: options.rawBody ?? JSON.stringify(body),
            }),
      }),
      env,
    )
  }
  return { ...harness, request, cookie, signedCookie }
}

test(
  "the settings endpoint requires signed-in correct-seat same-origin PUT and a registered canonical id",
  { skip: seatHarnessUnavailable },
  async (t) => {
    const { seat, request, cookie, signedCookie } = await fixture(t)
    const original = await seat.getCustom()
    for (const [body, options, expected] of [
      [{ id: "carbon" }, { cookie: null }, 401],
      [{ id: "carbon" }, { cookie: cookie + "tampered" }, 401],
      [{ id: "carbon" }, { cookie: signedCookie({ i: uid + 1 }) }, 401],
      [{ id: "carbon" }, { cookie: signedCookie({ e: 0 }) }, 401],
      [{ id: "carbon" }, { origin: "https://untrusted.test" }, 403],
      [{ id: "carbon" }, { origin: null }, 403],
      [{ id: "carbon" }, { method: "GET" }, 405],
      [{ id: "carbon" }, { method: "POST" }, 405],
      [{ id: "carbon" }, { method: "DELETE" }, 405],
      [{ id: "@carbon/react" }, {}, 400],
      [{ id: "CARBON" }, {}, 400],
      [{ id: "constructor" }, {}, 400],
      [{ id: "__proto__" }, {}, 400],
      [{ id: "unregistered" }, {}, 400],
      [{ id: null }, {}, 400],
      [{ id: 7 }, {}, 400],
      [{}, {}, 400],
      [[], {}, 400],
      [null, {}, 400],
      [null, { rawBody: "{" }, 400],
      [{ id: "carbon", padding: "x".repeat(257) }, {}, 413],
    ]) {
      const response = await request(body, options)
      assert.equal(
        response.status,
        expected,
        JSON.stringify([
          body,
          { ...options, cookie: options.cookie ? "[redacted]" : options.cookie },
        ]),
      )
      assert.deepEqual(await seat.getCustom(), original, "a refused request never changes settings")
    }
  },
)

test(
  "the narrow settings endpoint updates only DESIGN_SYSTEM and persists for future prototypes, not existing ones",
  { skip: seatHarnessUnavailable },
  async (t) => {
    const { seat, request, call } = await fixture(t)
    const guardrail = {
      id: "keep-me",
      kind: "guardrail",
      name: "Custom guardrail",
      text: "Keep custom rule",
      on: false,
    }
    const setting = {
      id: "existing-system-id",
      kind: "env",
      name: "DESIGN_SYSTEM",
      text: "primer-react@37",
      on: false,
    }
    const additional = {
      id: "keep-too",
      kind: "env",
      name: "CONTACT_ROLE",
      text: "Owners",
      on: true,
    }
    assert.ok(await seat.saveCustom([guardrail, setting, additional]))
    const before = await seat.getCustom()
    const other = (items) => items.filter((item) => item.name !== "DESIGN_SYSTEM")
    const start = async (id) => {
      const response = await call("/message", {
        sessionId: id,
        repo: "github/prototype",
        message: "Design a dashboard",
      })
      assert.equal(response.status, 200)
      return response.json()
    }
    assert.equal((await start("settings-primer")).designSystem, "primer")
    for (const [base, choice] of [
      ["/copilot", "carbon"],
      ["", "slds2"],
      ["/copilot", "primer"],
    ]) {
      // A stale full-array body would change unrelated rules. The dedicated path accepts only a choice.
      const response = await request({ id: choice }, { base })
      assert.equal(response.status, 200)
      const returned = await response.json()
      const readback = await request(undefined, { method: "GET", path: "/api/customize", base })
      assert.equal(readback.status, 200)
      const items = await readback.json()
      assert.deepEqual(
        returned,
        items,
        "save response and subsequent GET show the same stored defaults",
      )
      assert.equal(system(items).id, setting.id)
      assert.equal(system(items).text, choice)
      assert.equal(system(items).on, true)
      assert.deepEqual(other(items), other(before))
      assert.deepEqual(await seat.ctx.storage.get("customize"), items)
      assert.equal((await start(`settings-${choice}-new`)).designSystem, choice)
    }
    assert.equal((await seat.getSession("settings-primer")).designSystem, "primer")
    assert.equal((await seat.getSession("settings-carbon-new")).designSystem, "carbon")
    assert.equal((await seat.getSession("settings-slds2-new")).designSystem, "slds2")
  },
)

test(
  "a new DESIGN_SYSTEM default is added if absent, without overwriting a colliding id or exceeding 40 settings",
  { skip: seatHarnessUnavailable },
  async (t) => {
    const { seat, request } = await fixture(t)
    // This account has already seen the shipped defaults and deliberately removed them.
    await seat.ctx.storage.put(
      "customize-offered",
      (await seat.getCustom()).map((item) => item.id),
    )
    const makeRule = (id) => ({
      id,
      kind: "guardrail",
      name: `Rule ${id}`,
      text: "Keep me",
      on: true,
    })
    const existing = [
      makeRule("e-ds"),
      ...Array.from({ length: 38 }, (_, i) => makeRule(`custom-${i}`)),
    ]
    await seat.saveCustom(existing)
    assert.deepEqual(await seat.getCustom(), existing)
    const added = await request({ id: "carbon" })
    assert.equal(added.status, 200)
    const saved = await seat.getCustom()
    assert.equal(saved.length, 40)
    assert.equal(new Set(saved.map((item) => item.id)).size, 40)
    assert.deepEqual(
      saved.filter((item) => item.name !== "DESIGN_SYSTEM"),
      existing,
    )
    assert.equal(system(saved).text, "carbon")
    // At capacity a present choice remains editable.
    assert.equal((await request({ id: "slds2" })).status, 200)
    assert.equal(system(await seat.getCustom()).text, "slds2")
    // At capacity and absent, fail without losing any existing rule.
    const full = [...existing, makeRule("last-rule")]
    await seat.saveCustom(full)
    const refused = await request({ id: "carbon" })
    assert.equal(refused.status, 409)
    assert.deepEqual(await refused.json(), { error: "customization-full" })
    assert.deepEqual(await seat.getCustom(), full)
  },
)
