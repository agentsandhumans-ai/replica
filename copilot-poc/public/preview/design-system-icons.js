// Carbon 16px glyphs: Apache-2.0, carbon-design-system/carbon @ ea5518fc152ca5574fcbcf456fe51b35eb337faa
// See CARBON-ICONS-LICENSE. Remaining names use local compatibility glyphs.
const CARBON_GLYPHS = {
  "gear": "<path d=\"M13.5,8.4c0-0.1,0-0.3,0-0.4c0-0.1,0-0.3,0-0.4l1-0.8c0.4-0.3,0.4-0.9,0.2-1.3l-1.2-2C13.3,3.2,13,3,12.6,3 c-0.1,0-0.2,0-0.3,0.1l-1.2,0.4c-0.2-0.1-0.4-0.3-0.7-0.4l-0.3-1.3C10.1,1.3,9.7,1,9.2,1H6.8c-0.5,0-0.9,0.3-1,0.8L5.6,3.1 C5.3,3.2,5.1,3.3,4.9,3.4L3.7,3C3.6,3,3.5,3,3.4,3C3,3,2.7,3.2,2.5,3.5l-1.2,2C1.1,5.9,1.2,6.4,1.6,6.8l0.9,0.9c0,0.1,0,0.3,0,0.4 c0,0.1,0,0.3,0,0.4L1.6,9.2c-0.4,0.3-0.5,0.9-0.2,1.3l1.2,2C2.7,12.8,3,13,3.4,13c0.1,0,0.2,0,0.3-0.1l1.2-0.4 c0.2,0.1,0.4,0.3,0.7,0.4l0.3,1.3c0.1,0.5,0.5,0.8,1,0.8h2.4c0.5,0,0.9-0.3,1-0.8l0.3-1.3c0.2-0.1,0.4-0.2,0.7-0.4l1.2,0.4 c0.1,0,0.2,0.1,0.3,0.1c0.4,0,0.7-0.2,0.9-0.5l1.1-2c0.2-0.4,0.2-0.9-0.2-1.3L13.5,8.4z M12.6,12l-1.7-0.6c-0.4,0.3-0.9,0.6-1.4,0.8 L9.2,14H6.8l-0.4-1.8c-0.5-0.2-0.9-0.5-1.4-0.8L3.4,12l-1.2-2l1.4-1.2c-0.1-0.5-0.1-1.1,0-1.6L2.2,6l1.2-2l1.7,0.6 C5.5,4.2,6,4,6.5,3.8L6.8,2h2.4l0.4,1.8c0.5,0.2,0.9,0.5,1.4,0.8L12.6,4l1.2,2l-1.4,1.2c0.1,0.5,0.1,1.1,0,1.6l1.4,1.2L12.6,12z\"/><path d=\"M8,11c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3C11,9.6,9.7,11,8,11C8,11,8,11,8,11z M8,6C6.9,6,6,6.8,6,7.9C6,7.9,6,8,6,8 c0,1.1,0.8,2,1.9,2c0,0,0.1,0,0.1,0c1.1,0,2-0.8,2-1.9c0,0,0-0.1,0-0.1C10,6.9,9.2,6,8,6C8.1,6,8,6,8,6z\"/>",
  "issue-opened": "<path d=\"M14.5,14h-13c-0.2,0-0.3-0.1-0.4-0.2c-0.1-0.2-0.1-0.3,0-0.5l6.5-12C7.7,1,8,0.9,8.2,1.1c0.1,0,0.2,0.1,0.2,0.2l6.5,12 c0.1,0.2,0.1,0.3,0,0.5C14.9,13.9,14.7,14,14.5,14z M2.3,13h11.3L8,2.5L2.3,13z\"/><rect x=\"7.5\" y=\"6\" width=\"1\" height=\"3.5\"/><path d=\"M8,10.8c-0.4,0-0.8,0.3-0.8,0.8s0.3,0.8,0.8,0.8c0.4,0,0.8-0.3,0.8-0.8S8.4,10.8,8,10.8z\"/>",
  "alert": "<path d=\"M8,1C4.1,1,1,4.1,1,8s3.1,7,7,7s7-3.1,7-7S11.9,1,8,1z M8,14c-3.3,0-6-2.7-6-6s2.7-6,6-6s6,2.7,6,6S11.3,14,8,14z\"/><rect x=\"7.5\" y=\"4\" width=\"1\" height=\"5\"/><path d=\"M8,10.2c-0.4,0-0.8,0.3-0.8,0.8s0.3,0.8,0.8,0.8c0.4,0,0.8-0.3,0.8-0.8S8.4,10.2,8,10.2z\"/>",
  "person": "<path d=\"M8,2c1.4,0,2.5,1.1,2.5,2.5S9.4,7,8,7S5.5,5.9,5.5,4.5S6.6,2,8,2 M8,1C6.1,1,4.5,2.6,4.5,4.5S6.1,8,8,8s3.5-1.6,3.5-3.5 S9.9,1,8,1z\"/><path d=\"M13,15h-1v-2.5c0-1.4-1.1-2.5-2.5-2.5h-3C5.1,10,4,11.1,4,12.5V15H3v-2.5C3,10.6,4.6,9,6.5,9h3c1.9,0,3.5,1.6,3.5,3.5V15z\" />",
  "star": "<path d=\"M8,3.3l1.4,2.8l0.2,0.5l0.5,0.1l3.1,0.4L11,9.2l-0.4,0.4l0.1,0.5l0.5,3.1l-2.8-1.4L8,11.5l-0.5,0.2l-2.8,1.4l0.5-3.1 l0.1-0.5L5,9.2L2.8,7l3.1-0.4l0.5-0.1L6.6,6L8,3.3 M8,1L5.7,5.6L0.6,6.3l3.7,3.6L3.5,15L8,12.6l4.6,2.4l-0.9-5.1l3.7-3.6l-5.1-0.7 L8,1z\"/>",
  "bell": "<path d=\"M14.4,10.1L13,8.8V6.5c0-2.6-1.9-4.7-4.5-5v-1h-1v1C5,1.8,3,3.9,3,6.5v2.3l-1.4,1.3c-0.1,0.1-0.2,0.2-0.1,0.4V12 c0,0.3,0.2,0.5,0.4,0.5c0,0,0,0,0.1,0h3.5C5.5,13.9,6.6,15,8,15s2.5-1.1,2.5-2.5H14c0.3,0,0.5-0.2,0.5-0.4c0,0,0,0,0-0.1v-1.5 C14.5,10.4,14.4,10.2,14.4,10.1z M8,14c-0.8,0-1.5-0.7-1.5-1.5h3C9.5,13.3,8.8,14,8,14z M13.5,11.5h-11v-0.8l1.3-1.4 C3.9,9.3,4,9.1,4,9V6.5c0-2.2,1.8-4,4-4s4,1.8,4,4V9c0,0.1,0.1,0.3,0.1,0.4l1.4,1.3V11.5z\"/>",
  "arrow-up": "<polygon points=\"3.7,6.7 7.5,2.9 7.5,15 8.5,15 8.5,2.9 12.3,6.7 13,6 8,1 3,6 \"/>",
  "arrow-down": "<polygon points=\"12.3,9.3 8.5,13.1 8.5,1 7.5,1 7.5,13.1 3.7,9.3 3,10 8,15 13,10 \"/>",
  "search": "<path d=\"M15,14.3L10.7,10c1.9-2.3,1.6-5.8-0.7-7.7S4.2,0.7,2.3,3S0.7,8.8,3,10.7c2,1.7,5,1.7,7,0l4.3,4.3L15,14.3z M2,6.5 C2,4,4,2,6.5,2S11,4,11,6.5S9,11,6.5,11S2,9,2,6.5z\"/>",
  "download": "<polygon points=\"13,7 12.3,6.3 8.5,10.1 8.5,1 7.5,1 7.5,10.1 3.7,6.3 3,7 8,12 \"/><path d=\"M13,12v2H3v-2H2v2l0,0c0,0.6,0.4,1,1,1h10c0.6,0,1-0.4,1-1l0,0v-2H13z\"/>",
  "chevron-right": "<polygon points=\"11,8 6,13 5.3,12.3 9.6,8 5.3,3.7 6,3 \"/>",
  "chevron-down": "<polygon points=\"8,11 3,6 3.7,5.3 8,9.6 12.3,5.3 13,6 \"/>",
  "info": "<polygon points=\"8.5,11 8.5,6.5 6.5,6.5 6.5,7.5 7.5,7.5 7.5,11 6,11 6,12 10,12 10,11 \"/><path d=\"M8,3.5c-0.4,0-0.8,0.3-0.8,0.8S7.6,5,8,5c0.4,0,0.8-0.3,0.8-0.8S8.4,3.5,8,3.5z\"/><path d=\"M8,15c-3.9,0-7-3.1-7-7s3.1-7,7-7s7,3.1,7,7S11.9,15,8,15z M8,2C4.7,2,2,4.7,2,8s2.7,6,6,6s6-2.7,6-6S11.3,2,8,2z\"/>",
  "arrow-left": "<polygon points=\"6.7,12.3 2.9,8.5 15,8.5 15,7.5 2.9,7.5 6.7,3.7 6,3 1,8 6,13 \"/>",
  "arrow-right": "<polygon points=\"9.3,3.7 13.1,7.5 1,7.5 1,8.5 13.1,8.5 9.3,12.3 10,13 15,8 10,3 \"/>",
  "three-bars": "<rect x=\"2\" y=\"12\" width=\"12\" height=\"1\"/><rect x=\"2\" y=\"9\" width=\"12\" height=\"1\"/><rect x=\"2\" y=\"6\" width=\"12\" height=\"1\"/><rect x=\"2\" y=\"3\" width=\"12\" height=\"1\"/>"
}

// Original compatibility glyphs in the same semantic vocabulary as screen.json.
// Use only trusted path data; no model-generated SVG is ever inserted.
;(function () {
  const paths = Object.freeze({
    graph: "M2 2v12h12M3 11l4-5 3 3 4-6",
    people: "M6 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5zM1 14v-2a5 5 0 0 1 10 0v2M11 2a2.5 2.5 0 0 1 0 5m1 2a4 4 0 0 1 3 4v1",
    "credit-card": "M1 3h14v10H1zM1 6h14m-5 4h3",
    file: "M3 1h6l4 4v10H3zM9 1v4h4",
    inbox: "M2 2h12l1 8v4H1v-4zM1 10h4l1 2h4l1-2h4",
    package: "M8 1l7 4v7l-7 4-7-4V5zM1 5l7 4 7-4M8 9v7",
    calendar: "M2 3h12v12H2zM2 6h12M5 1v4m6-4v4",
    shield: "M8 1l6 2v5c0 4-6 7-6 7s-6-3-6-7V3zM5 8l2 2 4-4",
    gear: "M6 1h4l.5 2 2-1 2 3-1.5 2v2l1.5 2-2 3-2-1-.5 2H6l-.5-2-2 1-2-3L3 9V7L1.5 5l2-3 2 1zM8 6a2 2 0 1 0 0 4 2 2 0 1 0 0-4",
    home: "M1 7l7-6 7 6M3 6v9h4v-5h2v5h4V6",
    repo: "M3 1h10v12H3V1zm0 12v2h10M5 4h5M5 7h5",
    "issue-opened": "M8 1a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM8 4v5m0 2v1",
    "check-circle": "M8 1a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM4 8l3 3 5-6",
    alert: "M8 1l7 13H1zM8 5v4m0 2v1",
    clock: "M8 1a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM8 4v4l3 2",
    search: "M7 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11zM11 11l4 4",
    filter: "M1 2h14L9 8v6l-2-1V8z",
    plus: "M8 2v12M2 8h12",
    "kebab-horizontal": "M2 8h1m4 0h2m4 0h1",
    download: "M8 1v10m-4-4 4 4 4-4M2 11v4h12v-4",
    "sort-desc": "M1 3h8M1 7h6M1 11h4m8-6v9m-3-3 3 3 3-3",
    briefcase: "M1 5h14v10H1zM5 5V2h6v3M1 9h14",
    book: "M8 4Q5 1 1 2v11q4-1 7 2 3-3 7-2V2Q11 1 8 4zM8 4v11",
    organization: "M1 1h9v14H1zM10 6h5v9h-5M4 4h3m-3 3h3m-3 3h3m5-1h1",
    person: "M8 1a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM2 15v-2a6 6 0 0 1 12 0v2",
    rocket: "M5 10Q6 3 14 1q1 8-7 11zM5 6H2v5l3-1m5 1v3H5l2-2M2 14l2-2M10 5h.1",
    workflow: "M1 1h5v5H1zM10 10h5v5h-5zM3 6v6h7",
    database: "M2 4a6 3 0 1 0 12 0 6 3 0 1 0-12 0zM2 4v8a6 3 0 0 0 12 0V4M2 8a6 3 0 0 0 12 0",
    server: "M1 2h14v5H1zM1 9h14v5H1zM3 4.5h1m-1 7h1m3-7h6m-6 7h6",
    code: "M5 3L1 8l4 5m6-10 4 5-4 5M9 2l-2 12",
    tag: "M1 1h7l7 7-7 7-7-7zM5 4v1",
    law: "M8 1v13M4 15h8M2 4h12M2 4L0 9h4zM14 4l-2 5h4z",
    heart: "M8 14L2 8C-2 3 5-1 8 4c3-5 10-1 6 4z",
    "device-mobile": "M4 1h8v14H4zM7 13h2",
    mail: "M1 3h14v10H1zM1 3l7 6 7-6",
    globe: "M8 1a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM1 8h14M8 1q-7 7 0 14 7-7 0-14",
    note: "M2 2h12v12H2zM5 5h6M5 8h6M5 11h3",
    checklist: "M3 1h10v14H3zM5 5l1 1 2-2m-3 5 1 1 2-2m1-3h3m-3 4h3",
    trophy: "M4 1h8v5a4 4 0 0 1-8 0zm0 2H1v2q0 4 4 4m7-6h3v2q0 4-4 4M8 10v4m-4 1h8",
    cpu: "M3 3h10v10H3zM6 6h4v4H6zM5 1v2m6-2v2m-6 10v2m6-2v2M1 5h2m-2 6h2m10-6h2m-2 6h2",
    table: "M1 1h14v14H1zM1 6h14M1 10h14M6 1v14",
    project: "M1 1h14v14H1zM6 1v14m4-11v7",
    star: "M8 1l2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z",
    bell: "M3 6a5 5 0 0 1 10 0v4l2 2H1l2-2zm3 8h4",
    "triangle-down": "M4 6l4 4 4-4z",
    "arrow-up": "M8 14V2M3 7l5-5 5 5",
    "arrow-down": "M8 2v12M3 9l5 5 5-5",
    dash: "M2 8h12",
    x: "M3 3l10 10M13 3L3 13",
    "chevron-right": "M6 2l6 6-6 6",
    "chevron-down": "M2 6l6 6 6-6",
    check: "M2 8l4 4 8-8",
    info: "M8 1a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM8 7v5m0-8v1",
    "arrow-left": "M14 8H2m5-5L2 8l5 5",
    "arrow-right": "M2 8h12M9 3l5 5-5 5",
    "three-bars": "M2 4h12M2 8h12M2 12h12",
  })
  const own = (object, key) => typeof key === "string" && Object.hasOwn(object, key)
  window.replicaDesignIcon = (systemId, name) => {
    const system = globalThis.REPLICA_DESIGN_SYSTEMS.resolve(systemId)
    const primer = window.OCTICONS || {}
    if (system.id === "primer")
      return { viewBox: "0 0 16 16", markup: own(primer, name) ? primer[name] : primer.note || "" }
    if (system.id === "carbon" && own(CARBON_GLYPHS, name))
      return { viewBox: "0 0 16 16", markup: CARBON_GLYPHS[name] }
    const path = own(paths, name) ? paths[name] : paths.note
    const rounded = system.id === "slds2"
    return {
      viewBox: "0 0 16 16",
      markup: `<path d="${path}" fill="none" stroke="currentColor" stroke-width="${rounded ? "1.7" : "1.25"}" stroke-linecap="${rounded ? "round" : "square"}" stroke-linejoin="${rounded ? "round" : "miter"}"/>`,
    }
  }
})()
