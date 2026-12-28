// The design system Copilot designs in. Copilot writes each screen as data (screen.json), so the design system only
// decides how the screen is described to Copilot and how the preview draws it. Primer stays the default, so a person who changes nothing sees nothing change. See docs/design-systems.md.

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
  // The icon set the preview draws Copilot's icon names with. Every design system uses Octicons for now.
  icons: string
  // The preview's stylesheet in public/preview/themes/, or null for Primer's own colours.
  theme: string | null
}

export const DESIGN_SYSTEMS: readonly DesignSystem[] = [
  {
    id: "primer",
    name: "Primer",
    describe: "GitHub's Primer design system",
    packages: ["primer-react", "@primer/react"],
    docs: "https://primer.style/product/getting-started/react",
    icons: "octicons",
    theme: null,
  },
  {
    // Colours and type from the Agents & Humans patterns (shared/patterns-ui/src/tokens.css and the site's
    // global.css in agentsandhumans-ai/future-of-work-main), drawn by public/preview/themes/agents-and-humans.css.
    id: "agents-and-humans",
    name: "Agents & Humans",
    describe: "the Agents & Humans design system",
    packages: ["@agentsandhumans/patterns-ui", "agentsandhumans"],
    docs: "https://agentsandhumans.ai/patterns",
    icons: "octicons",
    theme: "agents-and-humans",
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

// A built screen remembers a design system other than Primer, so the preview (and the screen.json in a pull request)
// can say which one it was designed in. A Primer screen stays exactly as before.
export function stampDesignSystem<T extends Record<string, unknown>>(
  screen: T,
  d: DesignSystem,
): T & { designSystem?: string } {
  const { designSystem: _old, ...rest } = screen as T & { designSystem?: unknown }
  return (d.theme ? { ...rest, designSystem: d.id } : rest) as T & { designSystem?: string }
}
