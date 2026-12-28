# Design systems: how Copilot is told which one to design in

Copilot designs every screen in one design system. Today that is always Primer. This guide explains where the design system is chosen, so another one can be added without touching the prompts again.

## How it works now

- Copilot writes each screen as data (`screen.json`): navigation, a page header, metrics, charts, filters, a table and an inspector. That data names no design system, and Create PR commits it as it is.
- `src/design-system.ts` lists the design systems Replica knows. Each one has an id, a name, the words the prompts use for it, the packages that mean it, a docs link and an icon set. Primer is the only one and the default.
- The `DESIGN_SYSTEM` project default in Customize picks one, by its id (`primer`) or a package it names (`primer-react@37`). An unknown value, an empty one or a switched-off default leaves Primer.
- With each screen ask, the Worker sends the chosen design system's words to the container. The container puts them into the build, image and Figma prompts in place of `{{DESIGN_SYSTEM}}` (`container/design-system.mjs`). Without them, or with anything other than a short plain name, the container uses Primer.

Nothing a person sees changes yet: every account still gets Primer.

## Still Primer-only

| Part | Where |
| --- | --- |
| The preview's colours and spacing (42 Primer tokens) and its icons (Octicons) | `public/preview/`, `public/primer/primitives.css` |
| Status colours Copilot can pick (Primer label variants) | `STATUS_VARIANTS` in `container/server.mjs` |
| Default guardrails, lens files and the `DESIGN_SYSTEM` default | `DEFAULT_CUSTOM` and `DEFAULT_LENSES` in `src/index.ts` |
| The 12 default templates | `public/template-data.js`, `public/wireframe.css` |

## Next steps

1. Done: the design system setting above.
2. Restyle the preview: map the 42 tokens the preview uses, and Replica's icon names, to another design system, and add it to `DESIGN_SYSTEMS`.
3. Fill a design system from a team's sources (an approved `DESIGN-SYSTEM.md`, a Storybook or Figma variables), for the person to approve.
4. Suggest templates in that design system, approved one at a time.
5. Name the design system in Create PR, so a coding agent in the target repository builds with its components.

`node --experimental-strip-types --test tests/design-system.test.mjs` checks the setting.
