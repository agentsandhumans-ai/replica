// The Worker and browser resolve the same allowlisted IDs and package aliases.
import "../public/design-system-registry.js"

export type DesignSystem = {
  id: string
  name: string
  describe: string
  packages: string[]
  docs: string
  icons: string
}
type CustomSelection = { kind: string; name: string; on: boolean; text: string }
const registry = (
  globalThis as unknown as {
    REPLICA_DESIGN_SYSTEMS: {
      systems: readonly DesignSystem[]
      resolve(value: unknown): DesignSystem
      fromCustom(items: readonly CustomSelection[]): DesignSystem
      withSelection(items: readonly CustomSelection[], id: string): CustomSelection[]
    }
  }
).REPLICA_DESIGN_SYSTEMS

export const DESIGN_SYSTEMS = registry.systems
export const DEFAULT_DESIGN_SYSTEM = DESIGN_SYSTEMS[0]
export const designSystemFor = registry.resolve
export const designSystemFromCustom = registry.fromCustom
export const withDesignSystemSelection = registry.withSelection
export const designSystemPayload = (d: DesignSystem) => ({ id: d.id, describe: d.describe })

// Preserve the shipped Primer project default verbatim; never forward unknown design-system text as instructions.
export function designSystemSettingText(value: string, system: DesignSystem): string {
  return system.id === "primer" &&
    /^(primer|@primer\/react|primer-react)(@[~^]?\d+(?:\.\d+){0,2}(?:-[\w.-]+)?)?$/i.test(
      value.trim(),
    )
    ? value
    : system.id
}

// Replace only unchanged shipped rules; never overwrite a user's custom instructions.
export function designSystemRules(text: string, system: DesignSystem): string {
  if (system.id === "primer") return text
  return text
    .replace(
      "Use Primer React components and tokens. No custom colours, spacing or one-off components.",
      `Use ${system.describe} components and tokens. No custom colours, spacing or one-off components.`,
    )
    .replace(
      "Use Primer colour tokens so contrast holds in every theme.",
      `Use ${system.name} colour tokens so contrast holds in every theme.`,
    )
    .replace(
      "Use the repository's stack and Primer React components; no new dependencies without a reason.",
      `Use the repository's stack and ${system.name} components; no new dependencies without a reason.`,
    )
    .replace(
      "Start from a Primer layout (PageLayout, PageHeader, NavList, DataTable) and Primer tokens.",
      `Start with ${system.name} page, navigation and table patterns and tokens.`,
    )
}
