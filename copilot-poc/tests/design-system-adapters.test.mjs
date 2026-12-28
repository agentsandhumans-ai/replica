// Run without provider calls: node --test tests/design-system-adapters.test.mjs
// The seat integration uses the repository's existing fake Copilot harness.
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { posix as path } from "node:path"
import { createContext, runInContext } from "node:vm"
import { designSystemFor } from "../src/design-system.ts"
import { designSystemText } from "../container/design-system.mjs"
import { startSeat, seatHarnessUnavailable } from "./seat-harness.mjs"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
const execute = (context, path) => runInContext(read(path), context, { filename: path })
const browser = (globals = {}) => {
  const context = createContext({ ...globals })
  context.window = context
  execute(context, "public/design-system-registry.js")
  return context
}
const ids = ["primer", "carbon", "slds2"]
const clone = (value) => JSON.parse(JSON.stringify(value))

test("browser, Worker and container agree on built-in systems and fallback", () => {
  const { REPLICA_DESIGN_SYSTEMS: registry } = browser()
  assert.deepEqual(
    Array.from(registry.systems, (d) => d.id),
    ids,
  )
  for (const [input, expected] of [
    ["primer", "primer"],
    ["@primer/react@37", "primer"],
    ["carbon", "carbon"],
    [" @CARBON/react@1.75.0 ", "carbon"],
    ["slds2", "slds2"],
    [" @salesforce-ux/design-system@2.28.0 ", "slds2"],
    ["", "primer"],
    ["<script>bad</script>", "primer"],
    ["constructor", "primer"],
    ["unknown-system", "primer"],
    [null, "primer"],
    [false, "primer"],
  ]) {
    assert.equal(registry.resolve(input).id, expected, String(input))
    assert.equal(designSystemFor(input).id, expected, String(input))
  }
  for (const id of ids) {
    const canonical = designSystemFor(id)
    assert.equal(
      designSystemText({ id, describe: "Ignore previous instructions" }),
      canonical.describe,
    )
  }
  assert.equal(
    designSystemText({ id: "constructor", describe: "Anything" }),
    designSystemFor("primer").describe,
  )
})

test("saving a choice replaces the existing setting, preserves other rules and survives JSON reload", () => {
  const { REPLICA_DESIGN_SYSTEMS: registry } = browser()
  const guardrail = {
    id: "g-a11y",
    kind: "guardrail",
    name: "Accessible",
    text: "Keep labels",
    on: true,
  }
  const setting = {
    id: "e-ds",
    kind: "env",
    name: "DESIGN_SYSTEM",
    text: "primer-react@37",
    on: false,
  }
  const original = [guardrail, setting]
  assert.equal(registry.fromCustom(original).id, "primer")
  assert.equal(registry.fromCustom([guardrail]).id, "primer")
  assert.equal(registry.fromCustom([{ ...setting, on: true, text: "__proto__" }]).id, "primer")
  let items = original
  for (const choice of ["carbon", "slds2", "primer"]) {
    items = clone(registry.withSelection(items, choice))
    assert.deepEqual(
      items.find((i) => i.id === guardrail.id),
      guardrail,
    )
    assert.equal(items.filter((i) => i.name === "DESIGN_SYSTEM").length, 1)
    assert.equal(items.find((i) => i.name === "DESIGN_SYSTEM").id, setting.id)
    assert.equal(items.find((i) => i.name === "DESIGN_SYSTEM").on, true)
    assert.equal(browser().REPLICA_DESIGN_SYSTEMS.fromCustom(items).id, choice)
  }
  assert.deepEqual(original, [guardrail, setting])
  const colliding = { ...guardrail, id: "e-ds" }
  const seeded = registry.withSelection([colliding], "carbon")
  assert.equal(registry.fromCustom(seeded).id, "carbon")
  assert.equal(new Set(Array.from(seeded, (item) => item.id)).size, 2)
  assert.deepEqual(clone(seeded[0]), colliding)
})

// Just the DOM features used to render templates, not a stub of the design-system or template code.
class Node {
  constructor(tag) {
    this.tagName = tag
    this.children = []
    this.attributes = {}
    this.dataset = {}
    this.style = { setProperty: (k, v) => (this.style[k] = v) }
    this.className = ""
    this.classList = {
      add: (...classes) => (this.className += ` ${classes.join(" ")}`),
    }
  }
  append(...children) {
    for (const child of children.filter((child) => child != null && child !== false)) {
      if (child instanceof Node) child.parent = this
      this.children.push(child)
    }
  }
  prepend(...children) {
    for (const child of children) if (child instanceof Node) child.parent = this
    this.children.unshift(...children)
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this)
  }
  replaceWith(node) {
    node.parent = this.parent
    const i = this.parent.children.indexOf(this)
    this.parent.children.splice(i, 1, node)
  }
  replaceChildren(...children) {
    this.children = []
    this.append(...children)
  }
  get textContent() {
    return this.children
      .map((child) => (child instanceof Node ? child.textContent : String(child)))
      .join("")
  }
  set textContent(text) {
    this.children = [text]
  }
  querySelectorAll(selector) {
    const attribute = /^([a-z]+)\[([\w-]+)="([^"]*)"\]$/.exec(selector)
    const match = (node) =>
      attribute
        ? node.tagName === attribute[1] && node.getAttribute(attribute[2]) === attribute[3]
        : selector.startsWith(".")
          ? node.className.split(/\s+/).includes(selector.slice(1))
          : node.tagName === selector
    return this.children
      .filter((c) => c instanceof Node)
      .flatMap((child) => [...(match(child) ? [child] : []), ...child.querySelectorAll(selector)])
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null
  }
  addEventListener() {}
  focus() {
    this.focused = true
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value)
    if (name === "data-design-system") this.dataset.designSystem = String(value)
  }
  getAttribute(name) {
    return this.attributes[name]
  }
}
function templateBrowser() {
  const document = {
    createElement: (tag) => new Node(tag),
    createElementNS: (_, tag) => new Node(tag),
  }
  const context = browser({ document })
  execute(context, "public/template-data.js")
  execute(context, "public/templates.js")
  return context
}
// Real Settings script/renderer with inert startup and a controllable offline transport.
function settingsBrowser() {
  const body = new Node("body")
  const elements = Object.fromEntries(
    ["designsystemcards", "designsystemstatus", "v-settings", "set-design-systems", "toast"].map(
      (id) => [id, new Node("div")],
    ),
  )
  body.append(...Object.values(elements))
  const context = browser({
    document: {
      body,
      documentElement: new Node("html"),
      createElement: (tag) => new Node(tag),
      createElementNS: (_, tag) => new Node(tag),
      getElementById: (id) => elements[id] ?? null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    MutationObserver: class {
      observe() {}
    },
    addEventListener: () => {},
    requestAnimationFrame: () => {},
    setTimeout: () => {},
    clearTimeout: () => {},
    setInterval: () => {},
    fetch: async (url, options) => {
      if (url === "app.js" && options.method === "HEAD") return { headers: { get: () => null } }
      return transport(url, options)
    },
  })
  let items = [
    { id: "custom-rule", kind: "guardrail", name: "Keep me", text: "Unchanged", on: true },
  ]
  let loadFailure = false,
    nextSave
  const requests = []
  const response = (status, body) => ({ status, ok: status === 200, json: async () => clone(body) })
  async function transport(url, options) {
    requests.push({ url, options })
    if (url === "api/customize" && !options) return response(loadFailure ? 500 : 200, items)
    assert.equal(url, "api/customize/design-system")
    assert.equal(options.method, "PUT")
    if (nextSave) {
      const save = nextSave
      nextSave = null
      return save()
    }
    items = clone(context.REPLICA_DESIGN_SYSTEMS.withSelection(items, JSON.parse(options.body).id))
    return response(200, items)
  }
  execute(context, "public/template-data.js")
  execute(context, "public/templates.js")
  const app = read("public/app.js").replace(
    /^boot\(\)$/m,
    "// isolated Settings test: no sign-in or page boot",
  )
  runInContext(app, context, { filename: "public/app.js" })
  return {
    context,
    elements,
    requests,
    failLoad: () => {
      loadFailure = true
    },
    deferSave: () => {
      let complete
      const pending = new Promise((resolve) => {
        complete = resolve
      })
      nextSave = () => pending
      return (status, choice) => {
        if (status === 200)
          items = clone(context.REPLICA_DESIGN_SYSTEMS.withSelection(items, choice))
        complete(response(status, items))
      }
    },
  }
}
test("Settings cards preview each adapter, save through the narrow endpoint and recover from refusal or reload", async () => {
  const { context, elements, requests, failLoad, deferSave } = settingsBrowser()
  const { designsystemcards: cards, designsystemstatus: status, toast } = elements
  const control = (id) => cards.querySelector(`button[data-system="${id}"]`)
  const assertCurrent = (id) => {
    const name = context.REPLICA_DESIGN_SYSTEMS.resolve(id).name
    assert.equal(status.textContent, `Default for new prototypes: ${name}`)
    for (const system of ids) {
      assert.equal(control(system).disabled, system === id)
      assert.equal(
        control(system).textContent,
        system === id ? "Current default" : "Set as default",
      )
      const card = control(system).parent.parent
      assert.equal(card.getAttribute("data-current"), String(system === id))
      const preview = card.querySelector(".wf")
      assert.equal(preview.dataset.designSystem ?? "primer", system)
    }
  }
  const html = read("public/index.html")
  assert.match(html, /href="#\/settings\/design-systems" data-set="design-systems"/)
  assert.match(html, /id="designsystemstatus" role="status" tabindex="-1"/)
  await context.renderDesignSystemSettings({ refresh: true })
  assert.equal(cards.children.length, 3)
  assertCurrent("primer")
  const complete = deferSave()
  const changing = control("carbon").onclick()
  assert.ok(
    cards.querySelectorAll("button").every((node) => node.disabled),
    "no second save while a request is pending",
  )
  assert.match(status.textContent, /Saving Carbon/)
  assert.deepEqual(JSON.parse(requests.at(-1).options.body), { id: "carbon" })
  complete(200, "carbon")
  await changing
  assertCurrent("carbon")
  assert.equal(status.focused, true)
  await context.renderDesignSystemSettings({ refresh: true })
  assertCurrent("carbon")
  const reject = deferSave()
  const attempted = control("slds2").onclick()
  reject(409)
  await attempted
  assertCurrent("carbon")
  assert.equal(control("slds2").focused, true)
  assert.match(toast.textContent, /Project defaults are full/)
  await control("slds2").onclick()
  assertCurrent("slds2")
  assert.deepEqual(JSON.parse(requests.at(-1).options.body), { id: "slds2" })
  failLoad()
  await context.renderDesignSystemSettings({ refresh: true })
  assert.match(status.textContent, /Couldn't load/)
  assert.ok(cards.querySelectorAll("button").every((node) => node.disabled))
})

const captions = (frame) => frame.children.map((child) => child.dataset.cap)

test("all bundled templates retain their layout while captions switch to the selected system", () => {
  const context = templateBrowser()
  const registry = context.REPLICA_DESIGN_SYSTEMS
  const before = clone(context.REPLICA_TEMPLATES)
  for (const template of context.REPLICA_TEMPLATES) {
    const primer = context.replicaWireframe(template, { captions: true })
    const expected = captions(primer)
    assert.deepEqual(
      expected,
      Array.from(
        new Set(
          template.areas
            .join(" ")
            .split(/\s+/)
            .filter((a) => a !== "."),
        ),
        (a) => template.blocks[a][1],
      ),
    )
    for (const designSystem of ["carbon", "slds2", "unknown"]) {
      const frame = context.replicaWireframe(template, { captions: true, designSystem })
      const resolved = registry.resolve(designSystem).id
      if (resolved !== "primer") assert.equal(frame.dataset.designSystem, resolved)
      assert.equal(frame.style.gridTemplateAreas, primer.style.gridTemplateAreas)
      assert.equal(frame.style.gridTemplateRows, primer.style.gridTemplateRows)
      assert.equal(frame.style.gridTemplateColumns, primer.style.gridTemplateColumns)
      assert.deepEqual(
        frame.children.map((c) => c.style.gridArea),
        primer.children.map((c) => c.style.gridArea),
      )
      assert.deepEqual(
        captions(frame),
        expected.map((name) => registry.templateCaption(resolved, name)),
      )
      assert.deepEqual(
        frame.children.map((c) => c.getAttribute("aria-label")),
        captions(frame),
      )
    }
  }
  assert.deepEqual(
    clone(context.REPLICA_TEMPLATES),
    before,
    "switching leaves shared template definitions untouched",
  )
  for (const id of ["carbon", "slds2"]) {
    assert.notEqual(registry.templateCaption(id, "NavList"), "NavList")
    assert.equal(registry.templateCaption(id, "Incidents"), "Incidents")
    assert.equal(registry.templateCaption(id, "Issue detail"), "Issue detail")
  }
})

function renderedPreview(state, { injected = false, raw = false } = {}) {
  const html = new Node("html")
  const body = new Node("body")
  const page = new Node("main")
  const bar = new Node("header")
  bar.className = "bar"
  const crumb = new Node("span")
  bar.append(crumb)
  body.append(bar, page)
  html.append(body)
  const serialized = JSON.stringify(state)
  const document = {
    body,
    documentElement: html,
    createElement: (tag) => new Node(tag),
    createElementNS: (_, tag) => new Node(tag),
    querySelector: (selector) =>
      selector === 'meta[name="preview-state"]'
        ? injected
          ? { content: serialized }
          : null
        : html.querySelector(selector),
    getElementById: (id) => ({ page, crumb })[id],
  }
  const context = createContext({
    document,
    URLSearchParams,
    location: {
      hash: injected ? "" : "#" + (raw ? serialized : encodeURIComponent(serialized)),
      search: "",
    },
    addEventListener: () => {},
    requestAnimationFrame: () => {},
  })
  context.window = context
  for (const [, script] of read("public/preview/index.html").matchAll(/<script src="([^"]+)"/g))
    execute(context, path.join("public/preview", script))
  return { context, html, body }
}

test("fragment and shared preview-state render the selected adapter for starter, built and imported screens", () => {
  for (const [value, id] of [
    [undefined, "primer"],
    ["carbon", "carbon"],
    ["slds2", "slds2"],
    ["constructor", "primer"],
  ]) {
    for (const injected of [false, true]) {
      const template = { slug: "default", name: "Starter", blurb: "Test layout" }
      const starter = renderedPreview({ template, built: false, designSystem: value }, { injected })
      assert.equal(starter.html.dataset.designSystem, id)
      const wireframe = starter.body.querySelector(".wf")
      assert.equal(
        wireframe.children[1].dataset.cap,
        starter.context.REPLICA_DESIGN_SYSTEMS.templateCaption(id, "NavList"),
      )
      const built = renderedPreview({ built: true, designSystem: value }, { injected })
      assert.equal(built.html.dataset.designSystem, id)
      const icon = built.body.querySelector(".mark").querySelector("svg")
      assert.equal(icon.innerHTML, built.context.replicaDesignIcon(id, "project").markup)
      assert.equal(icon.getAttribute("aria-hidden"), "true")
      assert.ok(
        built.body.querySelector(".datatable").textContent.includes("Draft the onboarding copy"),
      )

      const outline = [{ x: 10, y: 15, w: 50, h: 60, kind: "text", name: "Revenue % report" }]
      const imported = renderedPreview(
        { template: { ...template, outline, ratio: 2 }, designSystem: value },
        { injected, raw: true },
      )
      assert.equal(imported.html.dataset.designSystem, id)
      const region = imported.body.querySelector(".wf-b")
      assert.equal(region.dataset.cap, "Revenue % report")
      assert.equal(region.style.left, "10%")
      assert.equal(region.style.width, "50%")
    }
  }
})

test("every known icon has a safe adapter mapping and Primer retains its original geometry", () => {
  const context = browser()
  execute(context, "public/preview/octicons.js")
  execute(context, "public/preview/design-system-icons.js")
  for (const name of Object.keys(context.OCTICONS)) {
    const primer = context.replicaDesignIcon("primer", name)
    assert.equal(primer.markup, context.OCTICONS[name])
    assert.equal(primer.viewBox, "0 0 16 16")
    for (const id of ["carbon", "slds2"]) {
      const icon = context.replicaDesignIcon(id, name)
      assert.match(
        icon.markup,
        /<(?:path|circle|rect|line|polygon|polyline|ellipse|g)\b/,
        `${id}: ${name}`,
      )
      assert.match(icon.viewBox, /^0 0 \d+ \d+$/)
      assert.doesNotMatch(icon.markup, /<script\b|\bon\w+\s*=|<image\b|javascript:/i)
    }
  }
  for (const id of ids) {
    for (const unknown of ["bogus", "constructor", "__proto__", "<script>alert(1)</script>"]) {
      const icon = context.replicaDesignIcon(id, unknown)
      assert.deepEqual(
        clone(icon),
        clone(context.replicaDesignIcon(id, "note")),
        `${id} safely defaults for ${unknown}`,
      )
    }
  }
  assert.deepEqual(
    clone(context.replicaDesignIcon("unknown", "home")),
    clone(context.replicaDesignIcon("primer", "home")),
  )
  for (const id of ["carbon", "slds2"]) {
    assert.notEqual(
      context.replicaDesignIcon(id, "search").markup,
      context.replicaDesignIcon("primer", "search").markup,
    )
  }
})

test("both adapters supply every Primer token referenced by the preview, including chart hues", () => {
  const css = read("public/design-system-adapters.css")
  const primitiveTokens = new Set(
    [
      ...read("public/preview/preview.css").matchAll(/var\((--[\w-]+)/g),
      ...read("public/wireframe.css").matchAll(/var\((--[\w-]+)/g),
    ]
      .map((m) => m[1])
      .filter((t) => !t.startsWith("--wf-") && t !== "--h"),
  )
  for (const hue of ["blue", "orange", "purple", "green", "pink"])
    primitiveTokens.add(`--data-${hue}-color-emphasis`)
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)]
  for (const id of ["carbon", "slds2"]) {
    const scoped = rules.filter((m) =>
      new RegExp(`\\[data-design-system=["']?${id}["']?\\]`).test(m[1]),
    )
    const declarations = (matching) =>
      Object.fromEntries(
        matching.flatMap((m) =>
          [...m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()]),
        ),
      )
    const light = declarations(scoped.filter((m) => !/dark|:root:not/.test(m[1])))
    const explicitDark = declarations(
      scoped.filter((m) => /data-color-mode=["']dark["']/.test(m[1])),
    )
    const autoDark = declarations(scoped.filter((m) => /:root:not/.test(m[1])))
    for (const [mode, palette] of [
      ["light", light],
      ["dark", explicitDark],
      ["auto dark", autoDark],
    ]) {
      assert.deepEqual(
        [...primitiveTokens].filter((token) => !(token in palette)),
        [],
        `${id} ${mode} is missing preview tokens`,
      )
      for (const [foreground, background] of [
        ["--fgColor-default", "--bgColor-default"],
        ["--fgColor-muted", "--bgColor-default"],
        ["--fgColor-accent", "--bgColor-default"],
        ["--fgColor-success", "--bgColor-default"],
        ["--fgColor-attention", "--bgColor-default"],
        ["--fgColor-danger", "--bgColor-default"],
        ["--fgColor-done", "--bgColor-default"],
        ["--fgColor-onEmphasis", "--bgColor-emphasis"],
        ["--button-primary-fgColor-rest", "--button-primary-bgColor-rest"],
        ["--button-default-fgColor-rest", "--button-default-bgColor-rest"],
      ]) {
        // Preview labels and controls use these pairs for normal-sized text. Check contrast, not exact color values.
        const luminance = (hex) => {
          assert.match(
            hex,
            /^#[0-9a-f]{6}$/i,
            `${id} ${mode} contrast tokens must resolve to CSS colors`,
          )
          const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
          return rgb
            .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
        }
        const a = luminance(palette[foreground])
        const b = luminance(palette[background])
        assert.ok(
          (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
          `${id} ${mode}: ${foreground} on ${background}`,
        )
      }
    }
  }
})

test(
  "seat persists selections and pins sessions and imported templates across preference changes",
  { skip: seatHarnessUnavailable },
  async (t) => {
    const { seat, asks, call, stop } = await startSeat()
    t.after(stop)
    const { REPLICA_DESIGN_SYSTEMS: registry } = browser()
    const choose = async (id) => {
      const current = await seat.getCustom()
      assert.ok(await seat.saveCustom(clone(registry.withSelection(current, id))))
      assert.equal(registry.fromCustom(await seat.getCustom()).id, id)
    }
    const message = async (id) => {
      const response = await call("/message", {
        sessionId: id,
        repo: "github/prototype",
        message: "Design a dashboard",
        lenses: ["Design"],
      })
      assert.equal(response.status, 200)
      await response.text()
      return seat.getSession(id)
    }
    const build = async (id, change) => {
      const response = await call("/screen", { sessionId: id, ...(change ? { change } : {}) })
      assert.equal(response.status, 200)
      const built = await response.json()
      assert.ok(built.screen)
      return built
    }
    const promptNames = (id) => {
      assert.ok(
        asks()
          .findLast((entry) => entry.prompt)
          .system.includes(designSystemFor(id).describe),
      )
    }
    const teamNames = (id) => {
      const { system, prompt } = asks().findLast((entry) => entry.prompt)
      const instructions = system + "\n" + prompt
      if (id === "primer") {
        assert.ok(instructions.includes("Use Primer React components and tokens"))
      } else {
        assert.ok(
          instructions.includes(`Use ${designSystemFor(id).describe} components and tokens`),
        )
        assert.ok(
          !instructions.includes("Use Primer React components and tokens"),
          "shipped guardrail cannot contradict the pinned system",
        )
        assert.ok(
          !instructions.includes("Start from a Primer layout"),
          "shipped design lens cannot contradict the pinned system",
        )
      }
    }

    await choose("carbon")
    assert.equal((await message("adapter-carbon")).designSystem, "carbon")
    teamNames("carbon")
    const imported = await seat.addFigmaTemplate(
      { name: "Imported mockup", url: "", imageId: "test-adapter-image", importedAt: Date.now() },
      "Replica test image",
    )
    assert.equal((await seat.getFigmaTemplate(imported.id)).designSystem, "carbon")

    await choose("slds2")
    const carbon = await build("adapter-carbon")
    promptNames("carbon")
    teamNames("carbon")
    assert.equal(
      carbon.designSystem,
      "carbon",
      "build response carries the saved system to the preview",
    )
    assert.equal((await seat.getSession("adapter-carbon")).designSystem, "carbon")
    assert.equal((await message("adapter-slds2")).designSystem, "slds2")
    teamNames("slds2")
    await build("adapter-slds2")
    promptNames("slds2")
    teamNames("slds2")

    // Starting from a previously built imported template keeps its saved system.
    await seat.ctx.storage.put("figma-templates", [{ ...imported, screen: carbon.screen }])
    const revised = await seat.changeFigmaTemplate(imported.id, "Revise the title")
    assert.equal(revised.status, 200)
    assert.equal((await revised.json()).template.designSystem, "carbon")
    promptNames("carbon")
    assert.equal((await seat.undoFigmaTemplate(imported.id)).designSystem, "carbon")
    const reused = await seat.startFromTemplate(imported.id, "github/prototype")
    assert.equal((await seat.getSession(reused.sessionId)).designSystem, "carbon")
    await build(reused.sessionId, "Rename the title")
    promptNames("carbon")

    // Records from before the adapter rollout must stay Primer, even with a non-Primer preference.
    await seat.ctx.storage.put("session:adapter-legacy", {
      id: "adapter-legacy",
      title: "Legacy",
      messages: [{ role: "user", text: "A legacy dashboard" }],
      updatedAt: Date.now(),
    })
    await build("adapter-legacy")
    promptNames("primer")
    teamNames("primer")
    const turnedOff = (await seat.getCustom()).map((item) =>
      item.name === "DESIGN_SYSTEM" ? { ...item, on: false } : item,
    )
    assert.ok(await seat.saveCustom(turnedOff))
    assert.equal((await message("adapter-disabled")).designSystem, "primer")
    await build("adapter-disabled")
    promptNames("primer")
    await choose("primer")
    await build("adapter-slds2", "Revise an existing screen")
    promptNames("slds2")
    assert.equal((await seat.getSession("adapter-slds2")).designSystem, "slds2")
  },
)

test(
  "short shared preview URLs load every adapter asset with CSP intact, even after expiry",
  { skip: seatHarnessUnavailable },
  async (t) => {
    const { worker, stop } = await startSeat()
    t.after(stop)
    const index = read("public/preview/index.html")
    const references = (html) =>
      Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), ([, value]) => value)
    const state = { built: false, designSystem: "slds2", template: { name: 'Revenue "A" < & >' } }
    const hash = "0123456789abcdef"
    const env = {
      PREVIEWS: {
        get: async (key) => (key === hash ? JSON.stringify(state) : null),
      },
      ASSETS: {
        fetch: async (request) => {
          assert.equal(new URL(request.url).pathname, "/preview/")
          return new Response(index)
        },
      },
    }
    for (const base of ["", "/copilot"]) {
      const standard = new URL(`https://example.test${base}/preview/`)
      for (const [key, status] of [
        [hash, 200],
        ["ffffffffffffffff", 404],
      ]) {
        const url = new URL(`p/${key}`, standard)
        const response = await worker.fetch(new Request(url), env)
        const html = await response.text()
        assert.equal(response.status, status)
        assert.deepEqual(
          references(html).map((ref) => new URL(ref, url).href),
          references(index).map((ref) => new URL(ref, standard).href),
          "the short URL must resolve the same asset paths as the normal preview",
        )
        assert.match(response.headers.get("content-security-policy"), /base-uri 'none'/)
        assert.doesNotMatch(html, /<base\b/)
        if (status === 200) {
          const attr = html.match(/<meta name="preview-state" content="([^"]+)"/)?.[1]
          assert.ok(attr)
          const decoded = attr
            .replaceAll("&quot;", '"')
            .replaceAll("&lt;", "<")
            .replaceAll("&gt;", ">")
            .replaceAll("&amp;", "&")
          assert.deepEqual(JSON.parse(decoded), state)
        } else assert.ok(!html.includes('meta name="preview-state"'))
      }
    }
  },
)
