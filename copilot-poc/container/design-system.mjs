// The design system Copilot designs in. The Worker sends it with each screen ask (src/design-system.ts). Without
// one, or with words that aren't a short plain name, Copilot designs in Primer, as it always has.
export const DEFAULT_DESIGN_SYSTEM = "GitHub's Primer design system"

export function designSystemText(value) {
  const words =
    typeof value?.describe === "string" ? value.describe.replace(/\s+/g, " ").trim() : ""
  return words && words.length <= 80 && /^[\p{L}\p{N} .,'’&()/+-]+$/u.test(words)
    ? words
    : DEFAULT_DESIGN_SYSTEM
}

// The screen prompts name the design system as {{DESIGN_SYSTEM}}.
export const inDesignSystem = (prompt, value) =>
  prompt.replaceAll("{{DESIGN_SYSTEM}}", designSystemText(value))
