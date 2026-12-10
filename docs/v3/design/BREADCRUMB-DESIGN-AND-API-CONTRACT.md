# Breadcrumb — design and API contract (#467)

**State:** Draft proposal · delegated review pending
**Issue:** [#467](https://github.com/vrassouli/Bluent/issues/467)
**Sibling item contract:** [#511](https://github.com/vrassouli/Bluent/issues/511)

## Design provenance

Editable design file: **Bluent v3 Design System**
Penpot file ID: b64f6665-c9ab-80b5-8008-c4ac99d9d000
Page 83: a447c3e1-4964-807c-8009-126f24aecbf9

| Board | Node ID | Scope |
|---|---|---|
| Breadcrumb anatomy & public API | a447c3e1-4964-807c-8009-126f24dec4f4 | Nav/ordered-list anatomy, nested composition, direct API and sizes. |
| Breadcrumb states, direction & layout | a447c3e1-4964-807c-8009-126f27bf6f00 | Link/current states, RTL specimen, responsive single-line and overflow boundary. |
| Breadcrumb accessibility, theming & ownership | a447c3e1-4964-807c-8009-126f2c15c1ac | Landmark name, keyboard semantics, theme matrix, shared ownership. |

All three boards are editable Penpot objects, not raster references. They are marked **DRAFT · DESIGN PROPOSAL**. This records the working direction and is not an independent human design signature, delegated acceptance, native accessibility certification, or pixel-diff approval.

## Source baseline

- Root component: `src/Bluent.UI/Components/BreadcrumbComponent/Breadcrumb.razor(.cs)`
- Item component: `src/Bluent.UI/Components/BreadcrumbComponent/BreadcrumbItem.razor(.cs)`
- Size enum: `BreadcrumbSize.cs`
- Styles: `src/Bluent.UI/Styles/Components/_breadcrumb.scss`
- Showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/Breadcrumbs.razor`
- Legacy consumer reference: `docs/components/breadcrumb.md` (unchanged)

## API contract

Keep the direct Breadcrumb parameter surface:

- `ChildContent : RenderFragment?`
- `Size : BreadcrumbSize`, default `Medium`; enum values `Small`, `Medium`, `Large`.

Preserve common inherited base members: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`. Do not add a direct `AriaLabel`, `Items`, `OnClick`, `Overflow`, `Size` alias, route provider, or keyboard callback.

The current `BreadcrumbItem` source surface is `Title` (required), `Href`, `Target`, and `Icon`. Its independent implementation and semantics are tracked in #511. #467 owns the root family composition, common size/layout contract, integrated demo and family-level docs; #511 owns the child item markup/semantics and visual states. Avoid duplicate or contradictory public API changes.

## Accepted working decisions (proposal)

1. Keep the semantic root as a `nav` containing one ordered list.
2. Let consumers provide a localized `aria-label` or `aria-labelledby` through the inherited `AdditionalAttributes` dictionary. Do not hard-code a default English name.
3. Keep the hierarchy single-line. On constrained inline size, allow horizontal scrolling instead of wrapping or inventing a menu API.
4. Keep navigation actions native: Tab/Shift+Tab traverse link items and Enter activates the focused link. Do not create arrow-key or roving-tabindex behavior. Show a 2px `:focus-visible` outline with a 2px offset, using `--colorStrokeFocus2` and system `Highlight` fallback. Reserve a 5px scrollport inset on all sides (and compensate the block-axis layout with a negative margin) so the outline plus offset is not clipped at either horizontal edge.
5. Keep separators decorative and out of the accessibility tree; #511 must implement/verify this at item level.
6. Keep current-page output non-navigational and expose current-page state; #511 owns the exact markup and `aria-current` implementation.
7. Reuse existing Fluent-derived theme tokens. Add no global token, density API, or theme parameter. In forced-colors media, retain the native `Highlight` outline; under reduced motion, disable link transitions.
8. Treat the Fluent 2 collapsed overflow menu as an acknowledged feature gap, not as behavior supported by this API. Any future functional menu needs a separate API/design owner and coordination with #511.

## Parity and validation gates

- Source/API parity: compare compiled direct parameter inventory with this contract.
- Render semantics: root landmark, accessible-name forwarding, ordered list, ChildContent and all three sizes.
- Browser behavior: narrow layout scroll, native link focus order, visible focus ring with geometry checked at both horizontal scroll limits, LTR/RTL, Light/Dark, browser-emulated forced-colors and reduced motion.
- Accessibility: inspect the browser accessibility tree for nav name, list/link/current semantics, decorative separator exclusion and focus visibility.
- Visual evidence: capture the real Demo at desktop/narrow widths, both directions, Light/Dark and browser forced-colors. Screenshots are diagnostic; no pixel-diff certification unless a separate diff is run.
- Native OS Contrast Themes and spoken AT remain explicit gates until actually exercised. Chromium emulation and AX-tree inspection are not substitutes.
- Validate the child component in the integrated breadcrumb trail only after #511's changes are available; do not silently take over its independent implementation.

## Known source gap to keep visible

The existing BreadcrumbItem implementation determines current state from an empty Href but still renders an anchor with no href attribute. It also emits its separator as a separate list item. These details require the #511 implementation to deliver the non-link current item, current-page announcement and decorative separator contract. The current task does not claim those gaps fixed.
