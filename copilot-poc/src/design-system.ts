// The design system Copilot designs in. Copilot writes each screen as data (screen.json), so the design system only
// decides how the screen is described to Copilot and, later, how the preview draws it. Primer is the only one so far,
// and it stays the default, so a person who changes nothing sees nothing change. See docs/design-systems.md.

export type DesignSystem = {
  // Stable id, saved nowhere yet; later steps use it to pick the preview's styles and icons.
  id: string
  // Short name shown to people.
  name: string
  // How Copilot's screen prompts name it, as in "recreate this screen in <describe>".
  describe: string
  // Packages that mean this design system when someone writes them in the DESIGN_SYSTEM project default.
  packages: string[]
  // Where its components are documented.
  docs: string
  // The icon set the preview draws Copilot's icon names with.
  icons: string
}

export const DESIGN_SYSTEMS: readonly DesignSystem[] = [
  {
    id: "primer",
    name: "Primer",
    describe: "GitHub's Primer design system",
    packages: ["primer-react", "@primer/react"],
    docs: "https://primer.style/product/getting-started/react",
    icons: "octicons",
  },
]

export const DEFAULT_DESIGN_SYSTEM: DesignSystem = DESIGN_SYSTEMS[0]

// The DESIGN_SYSTEM project default picks the design system: its id ("primer") or a package it names
// ("primer-react@37"), in any case. Anything else, an empty value or a switched-off default leaves Primer, as before.
export function designSystemFor(value: unknown): DesignSystem {
  if (typeof value !== "string") return DEFAULT_DESIGN_SYSTEM
  const wanted = value.trim().toLowerCase()
  if (!wanted) return DEFAULT_DESIGN_SYSTEM
  const pkg = wanted.replace(/^(@?[^@\s]+)@.*$/, "$1")
  return (
    DESIGN_SYSTEMS.find((d) => d.id === wanted || d.id === pkg || d.packages.includes(pkg)) ??
    DEFAULT_DESIGN_SYSTEM
  )
}

// What the container gets with a screen ask: only the words it puts in the prompt.
export const designSystemPayload = (d: DesignSystem) => ({ id: d.id, describe: d.describe })
