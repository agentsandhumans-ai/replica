# Design systems: how Copilot is told which one to design in

Copilot designs every screen in one design system: Primer unless a person picks another. This guide explains where the design system is chosen and how the preview draws it, so another one can be added without touching the prompts again.

## How it works now

- Copilot writes each screen as data (`screen.json`): navigation, a page header, metrics, charts, filters, a table and an inspector. That data names no design system, and Create PR commits it as it is.
- `src/design-system.ts` lists the design systems Replica knows: Primer, the default, and Agents & Humans. Each one has an id, a name, the words the prompts use for it, the packages that mean it, a docs link, an icon set and the preview stylesheet it uses.
- The `DESIGN_SYSTEM` project default in Customize picks one, by its id (`primer`, `agents-and-humans`) or a package it names (`primer-react@37`, `@agentsandhumans/patterns-ui`). An unknown value, an empty one or a switched-off default leaves Primer.
- With each screen ask, the Worker sends the chosen design system's words to the container. The container puts them into the build, image and Figma prompts in place of `{{DESIGN_SYSTEM}}` (`container/design-system.mjs`). Without them, or with anything other than a short plain name, the container uses Primer.

- A screen built in a design system other than Primer carries `"designSystem": "<id>"`, in the app and in the `screen.json` that Create PR commits. The preview sets that id on its page, and `public/preview/themes/<id>.css` sets the Primer values the preview reads to that design system's own. A Primer screen carries no such field and looks as it always has.

Nobody's preview changes until they set `DESIGN_SYSTEM` to `agents-and-humans` and build or fix a screen.

## Add a design system

1. Add it to `DESIGN_SYSTEMS` in `src/design-system.ts`, with `theme` set to its id.
2. Write `public/preview/themes/<id>.css` like `agents-and-humans.css`: a light block, a dark block and a dark block for the system setting, each setting every Primer value the preview reads, with a comment naming where each value comes from.
3. Load the stylesheet in `public/preview/index.html` and add the id to `DESIGN_THEMES` in `public/preview/preview.js`.

`tests/design-system.test.mjs` fails when a step is missing or a value isn't set.

## Still Primer-only

| Part | Where |
| --- | --- |
| The preview's icons (Octicons), sizes and shadows | `public/preview/` |
| Status colours Copilot can pick (Primer label variants) | `STATUS_VARIANTS` in `container/server.mjs` |
| Default guardrails, lens files and the `DESIGN_SYSTEM` default | `DEFAULT_CUSTOM` and `DEFAULT_LENSES` in `src/index.ts` |
| The 12 default templates | `public/template-data.js`, `public/wireframe.css` |

## Next steps

1. Done: the design system setting above.
2. Done for colours and type: the preview draws Agents & Humans screens in its colours. Its icons are still Octicons.
3. Fill a design system from a team's sources (an approved `DESIGN-SYSTEM.md`, a Storybook or Figma variables), for the person to approve.
4. Suggest templates in that design system, approved one at a time.
5. Name the design system in Create PR, so a coding agent in the target repository builds with its components.

`node --experimental-strip-types --test tests/design-system.test.mjs` checks the setting.
