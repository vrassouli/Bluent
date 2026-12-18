# Issue #527 — MenuItemGroup evidence

**Status:** Merged into unreleased `bluent-v3` via PR #695 as `f63807a59540e612ce706520a317322db0ae3405` on 2026-12-18. Issue #527 is closed; Bluent Project #5 Status is Done. Exact reviewed head `bf891a1379353f106ea4cc86896ff8f06f18225a` passed hosted CI: 12/12 workflows, 63 successful checks, 4 intentional skips, 0 failures and 0 pending.

## Scope and decisions

- Preserve source-backed direct API: required `Title : string` and optional `ChildContent : RenderFragment?`.
- Give the wrapper `role="group"` and connect `aria-labelledby` to the visible title.
- Do not add a focus target, menuitem role, selection/disabled state or group keyboard handler.
- Keep grouped MenuItems in the parent MenuList DOM sequence; nested MenuList descendants remain excluded by the existing nearest-menu boundary.
- Keep existing `.item-group > .title` style and component API; no new JS, Sass or localization assets.

## Design artifact

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 119 (`a65f3fc3-f6d0-80b7-8009-1cb51aa0bf5d`).

- Anatomy/API board: `a65f3fc3-f6d0-80b7-8009-1cb51ac788d3`.
- Visual states/themes board: `a65f3fc3-f6d0-80b7-8009-1cb53b8839cf`.
- Accessibility/keyboard/RTL board: `a65f3fc3-f6d0-80b7-8009-1cb53cdf6c07`.

These are editable issue-specific engineering design artifacts, not human designer approval or pixel-diff certification.

- Editable Penpot artifacts were exported and visually inspected after correcting absolute child coordinates on boards 02 and 03; all three boards now render the intended content and remain in the owned Bluent v3 Design System file.

## Current validation

- `MenuItemGroupRenderSemanticsTests`: **4/4 passed** (Release, no restore). Covers named group rendering, title relationship, safe/conflicting unmatched attrs, unchanged direct API and empty ChildContent.
- Demo changes add two English groups to File actions and two Persian groups to the RTL placement sample.
- Browser checks are complete in Chrome for both InteractiveWebAssembly and production-published InteractiveServer (55/55 each); raw reports and screenshots are retained under browser/.
- Release solution build and tests, Demo.Pages/SSR builds, docs/Skill/inventory/link checks and local runtime checks have passed on the rebased task branch. Exact-head hosted CI must be read from PR #695 for its current head SHA; results from the pre-rebase implementation head are not substituted.

## Feature/API demo coverage

The source/API inventory contains a feature-to-demo checklist for every MenuItemGroup-owned capability, including the direct Title / optional ChildContent parameters, inherited identity/styling/safe attributes, semantic naming, keyboard ownership, Persian RTL, Light/Dark, forced-colors, responsive containment and intentionally non-applicable focus/motion states. It records inherited Tooltip-family behavior as unchanged base behavior, not a new group feature. The live showcase demonstrates inherited Class/Style alongside Id, data-testid, and explicit Persian dir/lang.

See [the auditable API/asset/demo coverage inventory](../../../design/MENUITEMGROUP-API-ASSET-INVENTORY.md#feature--api-to-demo-coverage-checklist).
## Review notes

AI-performed technical and design review is complete for the checks documented below. No human designer sign-off, spoken assistive-technology result or native Windows Contrast Themes result is claimed.

## Real-browser acceptance evidence

The existing Menu runtime probe was extended with Issue #527-specific checks, preserving the original Persian selectors and the broader #461 Menu coverage.

- Chrome + InteractiveWebAssembly: **55/55 assertions passed**, 0 failed.
- Chrome + InteractiveServer: **55/55 assertions passed**, 0 failed.
- Both renderers verified two named role="group" structures in the English File actions menu; valid aria-labelledby relationships; no group tabindex; the six-item parent menu sequence in rendered DOM order; 390px/320px group containment within the menu surface; semantic title typography and theme-aware heading foreground; the native accessibility tree's computed "Document" group name; and actual ArrowDown traversal from the first MenuItem through the second group to Help center without focusing either wrapper.
- Both renderers also verified the Persian RTL menu's two named groups, RTL computed direction, and child counts (2 and 1), alongside the original RTL floating-surface geometry checks.
- Each renderer produced five screenshots: menu open, Persian RTL, Light, Dark and browser-emulated forced colors. These are retained alongside the raw JSON reports under browser/.
- Exact raw reports: browser/menuitemgroup-wasm-chrome.json and browser/menuitemgroup-server-chrome.json. Screenshot files are prefixed wasm- and server-.

The probe inherits the existing Menu host's visual and contrast coverage. Forced colors are browser-emulated, not native Windows Contrast Themes. Chromium accessibility-tree names are not spoken screen-reader acceptance. No NVDA, Narrator, JAWS or VoiceOver speech result is claimed. Design parity is recorded against the editable engineering proposal on Penpot page 119; no human designer sign-off or pixel-diff certification is claimed.
## AI-performed review record

Reviewed the component diff, inherited base-component identity/attribute behavior, public parameter reflection, existing MenuList query algorithm, and current Fluent 2 menu-group intent.

- **API / compatibility:** PASS. The only direct parameters remain Title (required) and ChildContent (optional). Inherited Id, Class, Style, AdditionalAttributes and Tooltip-family APIs remain. No package/dependency or style-token changes.
- **Semantic / attribute safety:** PASS. The wrapper has one role="group", aria-labelledby points to the visible title, and consumer overrides cannot replace root id/class/style, role, accessible name, visibility, focusability or event behavior. Safe data/direction/language/description attributes remain supported.
- **Keyboard / focus:** PASS. The group is not focusable. MenuItem descendants remain in the current parent MenuList sequence; real ArrowDown input traverses from the first group into the second without a group stop.
- **RTL / localization:** PASS for the rendered Persian demo. The consumer-provided Farsi titles are exposed as group names; both groups retain computed RTL direction and their expected child counts. No internal English-only string/resource was introduced.
- **Responsive group layout:** PASS for 390px and 320px. The group wrappers stay within the available Menu surface and preserve their title association and descendants.
- **Themes / visual treatment:** PASS for the existing theme contract. Group headings retain semibold typography and theme-aware foreground in Light/Dark. The component adds no private theme values, transitions or focus styling.
- **Build / tests / repository gates:** PASS. Release solution build succeeded with 0 warnings/0 errors; solution tests 924/924; focused MenuItemGroup tests 4/4; Demo.Pages and Demo.SSR Release builds succeeded; docs contract 0 findings; Skills contract 7 reviewed files/0 errors; Markdown link validation 573 files; inventory check passed; git diff --check passed.
- **Real browser:** PASS. Chrome WebAssembly 55/55 and Chrome production-published InteractiveServer 55/55. Each retained five screenshots and a raw JSON report under browser/.
- **Severity:** No unresolved blocking finding in MenuItemGroup scope.

**Residual limitations / out-of-scope observation:** forced-colors was browser-emulated, not native Windows Contrast Themes; Chromium AX-tree inspection is not spoken NVDA/Narrator/JAWS/VoiceOver acceptance. No human designer sign-off or pixel-diff certificate is claimed. An exploratory resize of an already-open Menu surface showed the shared Popover placement is not necessarily recalculated after the viewport is changed; this is a Menu/Popover-level behavior outside #527 and was not changed here. The final #527 responsive checks intentionally verify group containment inside the menu surface, not Popover repositioning after resize. Reduced motion was not independently exercised because the group introduces no animation or transition.
