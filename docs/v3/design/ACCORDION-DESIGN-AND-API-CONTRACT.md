# Accordion — Fluent design and API contract (#469)

> **Draft engineering contract · 2026-12-11 · unreleased.** These decisions govern the isolated Accordion v3 implementation. They do not approve global tokens or change released 2.x behavior.

## 1. Scope and provenance

Issue: [#469 — Accordion, sequence 42/66](https://github.com/vrassouli/Bluent/issues/469).

Implementation branch: `v3/issue-469-accordion`, based on `bluent-v3`. The task PR must target `bluent-v3`.

The correct Bluent v3 Penpot workspace was not available to the active design session. The required fallback was an editable Figma file, not a third-party Fluent kit. The Figma Starter file already contained three pages and did not permit a fourth page, so the Accordion design boards were added to unused canvas space on the existing foundation page without modifying its existing boards:

- File: [Bluent v3 Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Working page: `0:1` — `00 · Foundation research (#417)`.
- Anatomy and API board: `317:3` — [open](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3).
- States, themes and responsive board: `317:40` — [open](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40).
- Keyboard, accessibility and ownership board: `317:91` — [open](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91).
- Editable item component set: `316:179` — [open](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179).

The component set contains 16 item variants: `Theme` Light/Dark × `State` Collapsed/Expanded × `Interaction` Rest/Hover/Focused/Pressed. The component properties `Header`, `Show leading icon` and `Show header action` keep the specimen content editable. This is a technical design proposal; it is not an independent human designer signature, delegated approval, or pixel-diff certification.

## 2. Design decisions

### Semantic anatomy

1. The item owns one heading container with `role="heading"` and consumer-selected `aria-level`.
2. The disclosure is a native `button type="button"` and the only child of that heading.
3. The visible title supplies the button name. Decorative leading icon and chevron are hidden from the accessibility tree.
4. The optional `HeaderAction` is a sibling region beside the heading, never nested inside the disclosure button.
5. The panel shell has a stable ID from the component root ID. The button points to it with `aria-controls`; the panel points back with `aria-labelledby`.
6. The panel shell stays mounted while collapsed. `hidden` controls visibility; `DeferredLoading` controls only the child subtree.

### Expansion behavior

- `AccordionHeaderAction.Expand` is the backward-compatible default: activate a collapsed header to expand it; an expanded header is not collapsible. In that expanded state expose `aria-disabled="true"` while keeping the button focusable.
- `AccordionHeaderAction.Toggle` allows the same header to collapse its panel.
- `Multiple=false` permits at most one expanded panel; expanding a second panel collapses any other currently expanded sibling.
- `Multiple=true` permits concurrent expansion and does not add a radio, tablist, menu, or toolbar interaction model.
- `ExpandedChanged` fires only for a real state transition. The existing `Expand()`, `Collapse()` and `Toggle()` method names remain.

### Heading level

`AccordionPanel.HeadingLevel` is the only additive public API in this task. It defaults to 3 and is clamped to 1–6. Consumers choose the level to fit the surrounding document outline; the component does not guess hierarchy from its visual nesting.

### Panel landmark

The controlled panel always exposes `aria-labelledby`. A `role="region"` landmark is emitted only in single-open mode. In `Multiple=true` mode no per-panel region landmarks are emitted, avoiding landmark proliferation when many sections can be open at once.

### Keyboard and focus

- Native Tab / Shift+Tab reach the disclosure and any independent action controls in ordinary document order.
- Native Enter and Space activate the disclosure button.
- No arrow-key navigation, roving tabindex, custom keydown handler, or focus trap is introduced.
- The independent header action has its own accessible name and its own interaction; it never triggers disclosure.
- `:focus-visible` uses the approved global focus/brand semantic role, with the system `Highlight` value under forced-colors.
- Motion respects `prefers-reduced-motion`.

This follows the [WAI-ARIA APG Accordion Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) and uses Fluent 2's disclosure-first presentation as the visual reference. The APG pattern is the normative source for the heading/button and disclosure relationships; this component does not claim certification.

### Visual and responsive rules

- Single comfortable row density; no invented Size or Density API.
- Disclosure chevron remains at inline-start. RTL uses logical spacing and direction-aware chevron orientation.
- Header title may wrap; it must not force horizontal page overflow.
- The optional action remains a distinct control and can wrap to a second flex row at narrow widths.
- Expanded panel content follows the available inline size.
- Light/Dark visual states are represented in Figma. The Figma-local draft token collections are not shipped; CSS consumes the existing #418 semantic/theme tokens only.
- No custom Disabled, Loading, Error, Orientation or Size parameter is added.

## 3. Source API contract

### Accordion

- `ChildContent`
- `HeaderAction: AccordionHeaderAction` — default `Expand`, optional `Toggle`
- `Multiple: bool` — default `false`

### AccordionPanel

- `Header: string` (required)
- `HeaderIcon: IconDefinition?`
- `HeaderAction: RenderFragment?`
- `ChildContent: RenderFragment?`
- `HeadingLevel: int` — additive, default 3, normalized to 1–6
- `Expanded: bool`
- `ExpandedChanged: EventCallback<bool>`
- `DeferredLoading: bool`
- `PanelClasses: string?`
- `ExpandedClasses: string?`
- `CollapsedClasses: string?`
- `ExpandedHeaderClasses: string?`
- `CollapsedHeaderClasses: string?`
- Methods: `Expand()`, `Collapse()`, `Toggle()`

Both components keep the shared `BluentUiComponentBase` surface, including computed `Id`, class/style forwarding, unmatched attributes, and tooltip members. No new JS module or global token is added.

## 4. Implementation parity checklist

| Contract | Implementation target |
| --- | --- |
| Heading/button anatomy | `role=heading`, `aria-level`, native `button type=button` |
| Disclosure state | `aria-expanded`, stable `aria-controls` |
| Non-collapsible expanded state | `aria-disabled=true` only for `Expand` |
| Panel name | `aria-labelledby` to trigger ID |
| Panel presence | Stable shell, `hidden` while collapsed |
| Header action | Separate sibling region, no toggle bubbling |
| Multiple | At most one open when false; concurrent when true |
| Region landmarks | Single-open only; none in multiple-open |
| Native keyboard | Browser button behavior, no custom arrow model |
| Visual states | Light/Dark × Collapsed/Expanded × Rest/Hover/Focused/Pressed |
| Responsive / RTL | Logical CSS properties and wrapping header row |
| Motion / contrast | Reduced motion, forced-colors Highlight fallback |

Current code implementation is recorded in `src/Bluent.UI/Components/AccordionComponent/` and `src/Bluent.UI/Styles/Components/_accordion.scss`. The real-browser acceptance matrix and parity screenshots must be added to [the issue #469 evidence record](../quality/evidence/issue-469/README.md) before the issue enters Review.

## 5. Compiled public API review

The sole additive public parameter is reviewed in [Accordion API migration review](ACCORDION-API-MIGRATION-REVIEW.md). That record includes the exact Release metadata diff, compatibility rationale and snapshot regression coverage. No other public API addition is part of #469.

## 6. Acceptance boundaries

This contract is task-local and unreleased. Figma variant count does not prove browser parity; HtmlRenderer output does not prove real keyboard, layout, contrast or screen-reader behavior. Chrome/Edge runtime checks, WebAssembly and published InteractiveServer behavior, narrow viewport/RTL/theme coverage, forced-colors, native OS contrast, and spoken assistive technology must be reported separately. Human design approval is not inferred from agent-authored boards or source implementation.

No merge to `Dev`/main, stable package publication, release or deployment is authorized by this issue.
