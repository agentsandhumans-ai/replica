// Shared by the Worker and the two browser documents; IDs, not user strings, select an adapter.
;(function () {
  const systems = [
    {
      id: "primer",
      name: "Primer",
      describe: "GitHub's Primer design system",
      packages: ["primer-react", "@primer/react"],
      docs: "https://primer.style/product/getting-started/react",
      icons: "octicons",
    },
    {
      id: "carbon",
      name: "Carbon",
      describe: "IBM Carbon Design System",
      packages: ["@carbon/react", "@carbon/styles", "carbon-components", "carbon-components-react"],
      docs: "https://carbondesignsystem.com/",
      icons: "carbon-compatible",
      captions: {
        PageHeader: "UI shell / page heading",
        NavList: "Side navigation",
        DataTable: "Data table",
        UnderlineNav: "Tabs",
        FormControl: "Text input / form",
        ProgressBar: "Progress indicator",
        SegmentedControl: "Content switcher",
        TreeView: "Tree view",
        ActionList: "Structured list",
      },
    },
    {
      id: "slds2",
      name: "SLDS 2",
      describe: "Salesforce Lightning Design System 2",
      packages: [
        "slds",
        "slds2",
        "@salesforce-ux/design-system",
        "@salesforce/design-system-react",
      ],
      docs: "https://www.lightningdesignsystem.com/",
      icons: "slds-compatible",
      captions: {
        PageHeader: "Page header",
        NavList: "Vertical navigation",
        DataTable: "Data table",
        UnderlineNav: "Tabs",
        FormControl: "Form element",
        ProgressBar: "Progress indicator",
        SegmentedControl: "Button group",
        TreeView: "Tree",
        ActionList: "List",
      },
    },
  ]
  const resolve = (value) => {
    if (typeof value !== "string") return systems[0]
    const wanted = value.trim().toLowerCase()
    // Package versions may be supplied by an existing project default. Do not accept arbitrary suffixes.
    const pkg = wanted.replace(/^(@?[^@\s]+)@[~^]?\d+(?:\.\d+){0,2}(?:-[\w.-]+)?$/, "$1")
    return systems.find((d) => d.id === wanted || d.packages.includes(pkg)) || systems[0]
  }
  const fromCustom = (items) =>
    resolve(
      Array.isArray(items)
        ? items.find((i) => i?.on && i.kind === "env" && i.name === "DESIGN_SYSTEM")?.text
        : undefined,
    )
  const withSelection = (items, id) => {
    const index = items.findIndex((i) => i.kind === "env" && i.name === "DESIGN_SYSTEM")
    const text = resolve(id).id
    if (index >= 0) return items.map((i, n) => (n === index ? { ...i, on: true, text } : i))
    // Keep IDs unique even if a user-created item uses the default's original ID.
    let idForItem = "e-ds"
    for (let n = 1; items.some((i) => i.id === idForItem); n++) idForItem = "e-ds-" + n
    return [...items, { id: idForItem, kind: "env", name: "DESIGN_SYSTEM", text, on: true }]
  }
  const templateCaption = (id, caption) => {
    const captions = resolve(id).captions
    return captions && Object.hasOwn(captions, caption) ? captions[caption] : caption
  }
  globalThis.REPLICA_DESIGN_SYSTEMS = {
    systems,
    resolve,
    fromCustom,
    withSelection,
    templateCaption,
  }
})()
