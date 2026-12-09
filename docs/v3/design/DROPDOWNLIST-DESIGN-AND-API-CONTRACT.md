# DropdownList — Fluent design and API contract (#464)

> **Status: delegated AI design/API parity review accepted 2026-12-09.** This is a maintainer-requested review, not independent human designer sign-off or pixel-diff certification. Scoped to the isolated #464 v3 task branch; preserves the current public API and shared primitive ownership.

## Provenance and review state

- Issue: [#464 — DropdownList](https://github.com/vrassouli/Bluent/issues/464); parent epic [#416](https://github.com/vrassouli/Bluent/issues/416).
- Owned Penpot file: **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page 82: `a447c3e1-4964-807c-8009-1202f7b42f06`.
- Board A — anatomy/API: `a447c3e1-4964-807c-8009-12036bf2efce`.
- Board B — states/virtualization: `a447c3e1-4964-807c-8009-120370be883e`.
- Board C — accessibility/RTL: `a447c3e1-4964-807c-8009-1203a978261c`.
- References: [Fluent 2](https://fluent2.microsoft.design/) and [Microsoft Fluent Web Components Listbox](https://learn.microsoft.com/en-us/fluent-ui/web-components/components/listbox).
- Delegated AI design/API parity review completed 2026-12-09 against all three editable board exports, the current public API/source, and retained Chrome/Edge WebAssembly/InteractiveServer evidence. API ownership, state semantics, keyboard scope, virtualization, RTL and 320px layout align. This is not independent human designer sign-off or pixel-diff certification.

## Component boundary

`DropdownList<TItem,TValue>` is the data-backed listbox composition. It owns filtered provider requests, virtualization, logical option position, active navigation and selection callback dispatch. `DropdownSelect<TValue>` owns the outer selected-value display and trigger. Shared Popover owns popup placement, outside/Escape dismissal and focus restoration. Do not duplicate those owners in DropdownList.

## Anatomy

- Outer selected-value field and trigger Button: DropdownSelect.
- Detached popup surface: shared Popover.
- Optional filter TextField: DropdownList.
- One focusable `role=listbox` viewport and active-descendant owner.
- Virtualized rows are presentational `role=option` items without nested interactive descendants.
- Selected display, Tag dismiss and clear Buttons remain sibling controls; never nest interactive controls.

## State and variant matrix

| Axis | Supported/source-backed state | Design treatment | Boundary |
|---|---|---|---|
| Selection | Single | One selected item, `Value` / `ValueChanged` | Parent owns value |
| Selection | Multiple | Multiple selected items, `Values` / `ValuesChanged` | Presence of ValuesChanged selects mode |
| Option | Unselected | Normal option row | Present in source |
| Option | Selected | Selected row + `aria-selected=true` | Independent from active focus |
| Option | Active | Highlighted navigation target | `aria-activedescendant` points to resolved option |
| Option | Disabled | **Unsupported today** | No item-level Disabled parameter in ListItem |
| Filtering | Visible / hidden | Filter TextField controlled by HideFilter | No separate search model |
| Results | Populated / empty | Virtualized rows / EmptyContent | Provider owns total count |
| Clear | Visible / hidden | Clear and Tag dismissal enabled or hidden | HideClear suppresses both |
| Theme | Light / dark | Existing component/theme tokens | No new token family |
| Contrast | Forced colors | System Highlight and HighlightText | Native Windows acceptance separate |
| Direction | LTR / RTL | Logical alignment/placement | Verify rendered geometry |
| Width | Desktop / narrow 320px | Popup constrained to viewport | No horizontal overflow target |
| Focus | Keyboard focus-visible | Existing Button focus-ring token | No new focus API |
| Size/density | Single base size | Existing 32px base surface; ItemSize is the Virtualize estimated row height, not density styling | No Size/Density API |
| Viewport | MaxHeight | Caps listbox viewport height; overflow scrolls inside the listbox | Does not set row height or popup placement |

## Keyboard and accessibility contract

| Input | Ownership and expected behavior |
|---|---|
| ArrowDown / ArrowUp | DropdownList moves active logical option and prevents native scroll |
| Home / End | DropdownList moves to first / last option |
| PageDown / PageUp | DropdownList moves by visible virtualized page |
| Enter / Space | DropdownList requests selection of active option |
| Trigger ArrowUp / ArrowDown | Existing wrapper path; JS only prevents native default scroll |
| Escape / outside dismissal | Shared Popover owns dismissal and focus restoration |
| Tab / Shift+Tab | Shared popup/host focus policy; no new listbox focus trap |
| Type-ahead | Not implemented in current source; explicit limitation |

The listbox exposes a localized accessible name, `aria-multiselectable` only in multi mode and a stable `aria-activedescendant` when an active virtual item is resolved. Each option has `role=option`, `aria-selected`, stable index-based ID, `aria-posinset` and `aria-setsize`. Active navigation and selected state are independent. `ItemContent` is presentational only.

## API policy

Keep the current public parameter surface source-compatible. No per-item Disabled, type-ahead, size/density, search, multi-select or keyboard callback API is approved. Exact direct/inherited API, callback signatures, supporting types, resources and JS/CSS assets are in [the API/asset inventory](DROPDOWNLIST-API-ASSET-INVENTORY.md).

## Delegated design review — 2026-12-09

1. **Accepted:** the three editable boards represent the actual component boundary and existing public API; no invented `Size`, `Density`, per-option `Disabled` or type-ahead contract is introduced.
2. **Accepted:** selected state (`aria-selected`) remains distinct from active navigation (`aria-activedescendant`); keyboard ownership matches DropdownList versus Popover and is covered by retained real-browser checks.
3. **Accepted:** responsive/RTL composition is coherent with the current logical layout; browser evidence verifies RTL direction and no horizontal overflow at 320px.
4. **Accepted with explicit limits:** `ItemSize` controls the virtualization row-height estimate, `MaxHeight` caps the listbox viewport, and the component retains one base visual size. Neither parameter is a size/density variant API.
5. **Not claimed:** independent human designer sign-off, pixel-diff certification, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance or blanket WCAG certification. Per-option disabled and type-ahead remain future-scope decisions, not #464 defects.

## Implementation mapping

| Board | Source mapping | Demo fixture |
|---|---|---|
| Anatomy/API | `DropdownList.razor`, code-behind, `_dropdown-select.scss` | `/components/dropdown-lists` |
| States/virtualization | `SetActiveIndexAsync`, provider, `ListItem`, `Virtualize<TItem>` | Provider-backed and multi-select examples |
| Accessibility/RTL | Listbox markup, keyboard handlers, localized resources, Popover wrapper | RTL section and composed DropdownSelect examples |

No new global tokens or SCSS visual treatment was required: current source already includes focus-visible, dark-theme and forced-colors styling. The delegated review accepts the existing token/API boundary and the documented state/layout behavior. Exact pixel-diff comparison, native Windows Contrast Themes and spoken screen-reader acceptance are not claimed.
