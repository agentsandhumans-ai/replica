// Trust only known IDs at the prompt boundary, not arbitrary describe strings.
export const DEFAULT_DESIGN_SYSTEM = "GitHub's Primer design system"
const names = Object.freeze({
  primer: DEFAULT_DESIGN_SYSTEM,
  carbon: "IBM Carbon Design System",
  slds2: "Salesforce Lightning Design System 2",
})
export function designSystemText(value) {
  return typeof value?.id === "string" && Object.hasOwn(names, value.id)
    ? names[value.id]
    : DEFAULT_DESIGN_SYSTEM
}
export const inDesignSystem = (prompt, value) =>
  prompt.replaceAll("{{DESIGN_SYSTEM}}", designSystemText(value))
