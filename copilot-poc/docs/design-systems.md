# Design system adapters

Replica renders a shared screen format, with three built-in preview adapters: Primer (default), Carbon and Salesforce Lightning Design System 2 (SLDS 2). They change the rendered prototype, not Replica's own interface.

## Choose and reuse a design system

- In Settings → Design systems, compare preview cards and choose the default for new prototypes. The same selection is available on Create beside Templates and in Customize → Project defaults → DESIGN_SYSTEM. The dedicated selector updates only the design-system setting on the server. A full customization list without that setting must have a free slot before a new selection can be added. The choice is saved with the account's existing project defaults. The selector saves one of `primer`, `carbon` or `slds2`. The existing project-default text field also accepts supported package aliases (for example, `primer-react@37`, `@carbon/react` or `@salesforce-ux/design-system`). Missing, disabled, malformed and unknown choices resolve to Primer.
- New conversations and imported image templates pin the resolved ID on their server-side record. Changing the account default does not restyle existing work. Old records without a design-system ID remain Primer; an imported template's prototypes, revisions, undo history and shared previews keep the template's ID.
- The 12 built-in layouts retain their structure. Their cards, starter art and component captions use the selected system, while imported artwork keeps its own saved adapter.
- Copilot uses the same design system for screen generation, revisions and image/Figma recreation. Unchanged shipped design and engineering rules are adapted at request time, without modifying the saved files. User-edited rules and lenses remain intact. The container uses an allowlisted ID, never free-form prompt text.
- The preview state carries the ID in both fragment and short links. Create PR's README names the adapter; `screen.json` remains structured screen data, not generated framework component code.

## Add an adapter

| Layer | Contract |
| --- | --- |
| Registry and selection | `public/design-system-registry.js` (shared with `src/design-system.ts`); canonical ID, package aliases, template captions |
| Container prompt | `container/design-system.mjs`; match ID to a fixed name |
| Rendering | `public/design-system-adapters.css`; map every existing preview token role, chart hue, template accent and shape in light and dark |
| Icons | `public/preview/design-system-icons.js`; map the stable screen icon vocabulary to trusted local SVG glyphs; unknown icons use Note |
| Persistence | Session and imported template records in `src/index.ts`; share state and Create PR read the saved ID |
| Tests | `tests/design-system-adapters.test.mjs`, `tests/design-system-settings.test.mjs` and `tests/design-system.test.mjs` |

The adapters are self-contained, offline preview compatibility layers. Carbon uses a subset of IBM's published icons (see the bundled Apache-2.0 license) and original compatibility glyphs for the remaining names. SLDS 2 uses local compatibility glyphs and palette values mapped to its semantic surface, text, border, brand and feedback roles. The values are local approximations, not an imported vendor theme or certification of Carbon/SLDS conformance. Fonts fall back to locally available fonts. No new dependencies, CDNs, vendor services or icon requests were added.

References: [Carbon color tokens](https://carbondesignsystem.com/guidelines/color/tokens/), [Carbon icons](https://github.com/carbon-design-system/carbon/tree/ea5518fc152ca5574fcbcf456fe51b35eb337faa/packages/icons), [SLDS 2 global styling hooks](https://www.lightningdesignsystem.com/2e1ef8501/v/61481/p/777f5a-global-styling-hooks).

## Offline verification

From `copilot-poc`, on Node 22 or later:

```sh
node --experimental-strip-types --test tests/design-system.test.mjs tests/design-system-adapters.test.mjs tests/project-rules.test.mjs tests/design-system-settings.test.mjs
node tests/team-setup.mjs
```

The integration tests use the existing local fake-Copilot harness with Wrangler/esbuild when installed. Node 24 can also run them without installing dependencies, using native TypeScript loading and the same Cloudflare stubs. On older Node versions without the loader or bundler, the Worker integration tests explicitly skip. None of these tests calls GitHub Copilot, a remote provider, or CI.

## Not included

Automatic `DESIGN-SYSTEM.md` import, native Carbon React or Salesforce components, org-specific SLDS theme hooks, Figma variable ingestion, and suggesting new templates from a component library remain separate work. The existing screen schema, accessible chart interactions, and export contract stay unchanged.
