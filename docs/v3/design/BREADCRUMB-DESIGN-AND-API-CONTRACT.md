# Breadcrumb — design and API contract (#467)

**State:** Delegated AI source/design/API parity review accepted; implementation integration in progress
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

All three boards are editable Penpot objects, not raster references. They are marked **AI REVIEWED · ACCEPTED (DELEGATED)** after source/design/API parity review. This is not an independent human designer signature, native accessibility certification, or pixel-diff approval.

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

The BreadcrumbItem source surface is Title (required), Href, Target, and Icon. Its non-link current-page semantics, decorative separator treatment and item states were implemented in #511 and merged into bluent-v3 by PR #617. #467 owns the root family composition, common size/layout contract and root focus/scroll behavior; #511 owns child item markup and semantics. Avoid duplicate or contradictory public API changes.

## Accepted design and behavior

1. Keep the semantic root as a nav containing one ordered list.
2. Let consumers provide a localized aria-label or aria-labelledby through inherited AdditionalAttributes. Do not hard-code a default English name.
3. Keep the hierarchy single-line. On constrained inline size, allow horizontal scrolling instead of wrapping or inventing a menu API.
4. Keep navigation actions native: Tab/Shift+Tab traverse link items and Enter activates the focused link. Do not create arrow-key or roving-tabindex behavior. Show a 2px focus-visible outline with a 2px offset, using the existing focus token and system Highlight fallback. Reserve a 5px scrollport inset on all sides so the outline plus offset is not clipped at either horizontal edge or the top/bottom.
5. Keep separators decorative and out of the accessibility tree. The integrated #511 implementation emits li.separator[aria-hidden="true"].
6. Keep current-page output non-navigational and expose current-page state. The integrated #511 implementation renders a non-link current item and places aria-current="page" on its owning list item.
7. Reuse existing Fluent-derived theme tokens. Add no global token, density API, or theme parameter. In forced-colors media, retain the native Highlight outline; under reduced motion, disable link transitions.
8. Treat the Fluent 2 collapsed overflow menu as an acknowledged feature gap, not as behavior supported by this API. Any future functional menu needs a separate API/design owner.

## Integrated child semantics

PR #617 merged the #511 implementation into bluent-v3. An empty Href now renders a non-interactive current item inside the owning li[aria-current="page"]; ancestor destinations remain native anchors. Separators are sibling li.separator[aria-hidden="true"] elements, and redundant item/separator icons are hidden from the accessibility tree. The combined browser and renderer evidence is recorded in the #467 and #511 evidence ledgers.

## Parity and validation gates

- Source/API parity: compare compiled direct parameter inventory with this contract.
- Render semantics: root landmark, accessible-name forwarding, ordered list, ChildContent and all three sizes.
- Browser behavior: narrow layout scroll, native link focus order, visible focus ring with geometry checked at both horizontal scroll limits, LTR/RTL, Light/Dark, browser-emulated forced-colors and reduced motion.
- Accessibility: inspect the browser accessibility tree for nav name, list/link/current semantics, decorative separator exclusion and focus visibility.
- Visual evidence: capture the real Demo at desktop/narrow widths, both directions, Light/Dark and browser forced-colors. Screenshots are diagnostic; no pixel-diff certification unless a separate diff is run.
- Native Windows 11 + Edge + production InteractiveServer High Contrast passed 17/17 assertions in the integrated preview on 2026-12-10. Spoken NVDA, Narrator and VoiceOver remain untested; Chromium AX-tree inspection is not spoken AT validation.
- Re-run root and child behavior together on the final parent PR head. The previous combined preview passed 68/68 browser assertions, combined renderer tests 14/14, full Release build with 0 warnings/errors and full tests 522/522. The current local merge was also rebuilt/tested separately; exact-head hosted CI remains required after push.
