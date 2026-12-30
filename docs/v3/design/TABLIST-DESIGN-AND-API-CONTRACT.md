# TabList — Fluent 2 design and API contract (#465)

> **AI design review: approved with documented adaptations · 2026-12-10.** This is an agent-authored Fluent 2 design decision for the isolated v3 task branch, not a human designer signature or an instruction to change released 2.x behavior.

## 1. Ownership and files

- Issue: https://github.com/vrassouli/Bluent/issues/465
- Branch: `v3/issue-465-tablist` → `bluent-v3`
- Canonical reference: [`docs/v3/components/tab-list.md`](../components/tab-list.md)
- Source: `src/Bluent.UI/Components/TabListComponent/`
- Overflow owner: `src/Bluent.UI/Components/OverflowComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_tab-list.scss`, `_overflow.scss`
- Keyboard module: `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts`
- Penpot file/page/boards and saved version are recorded in the component reference and the issue body.

## 2. Source inventory and API boundary

The direct TabList API is Appearance, Size, SelectedIndex, SelectedIndexChanged, OnTabAdded and EmptyContent. ChildContent and Orientation come from Overflow. Tab direct API is Text, MenuLabel, Icon, Href, Match, Data, DeferredLoading, OnClick, Orientation, ChildContent and Actions. No new public API is proposed. Internal implementation may add private-protected wrapper hooks to Overflow and a component-owned JS interop helper; no new public/protected consumer API is introduced.

## 3. Semantics matrix

| Variant | Native element / role | Required relationships | Keyboard owner |
| --- | --- | --- | --- |
| Panel tab with content | `button[role=tab]` | `aria-selected`, `aria-controls`; panel `role=tabpanel`, `aria-labelledby`; runtime sets `tabindex=0` only without focusable descendants, otherwise `-1` | TabList-scoped keyboard helper; native Enter/Space click |
| Panel tab without content | `button[role=tab]` | `aria-selected`; no empty panel or dangling `aria-controls` | Same TabList helper |
| Href navigation item | Native `a[href]` | `aria-current=page` when route-active; accessible name via Text or aria-label/`MenuLabel` (without forcing the overflow-only label into the visible strip) | Browser anchor navigation; no panel roving focus |
| Overflow representation | Existing `MenuItem` | MenuList/MenuItem semantics | Existing shared Popover/MenuList |

Do not put `role=tab` on route anchors or overflow MenuItems. Keep route navigation and panel selection as two separate compositions.

## 4. Keyboard contract

The panel focus strategy follows the Tabs pattern: when a selected panel has no sequentially focusable descendants, it gets `tabindex=0` so text/data-first content is reachable; when it contains links or controls, the panel gets `tabindex=-1` and Tab enters the first focusable descendant directly. Hidden panels are `tabindex=-1`. A host-scoped MutationObserver recalculates this on panel child/attribute changes. Panel tabs use manual activation. Horizontal: Left/Right moves one enabled visible tab in visual order (reverse in RTL). Vertical: Up/Down. Home/End target first/last enabled visible tab. Navigation wraps. Arrow/Home/End only move focus; Enter/Space activate the native button. Tab/Shift+Tab exit naturally. After focus returns from outside, the selected visible tab is the roving entry point; if selection resides in overflow, the first visible enabled tab is the entry point. Disabled and overflow-hidden items are skipped. Href anchors are not intercepted.

The manual model avoids mounting DeferredLoading panels merely because the user is inspecting focus position. Pointer activation, Enter and Space commit selection through the existing Blazor click callback.

## 5. Overflow / lifecycle boundaries

The existing Overflow implementation remains the single owner of ResizeObserver measurement, the overflow trigger, Popover surface, MenuList, dismissal and focus restoration. TabList opts into a dedicated visible-item measurement wrapper. Its child item layout and measurement must be validated in horizontal/vertical modes, LTR/RTL, fixed/narrow widths, and dynamic content. Keyboard listeners are scoped to one TabList root and removed in `DisposeAsync`; no document-global keyboard listener or second popup is permitted.

## 6. Fluent 2 design decision — AI review 2026-12-10

**Decision: APPROVED WITH ADAPTATIONS.** The visual and interaction direction in the four editable Penpot boards is suitable for the Bluent v3 TabList implementation. This is the delegated AI design decision requested for #465; it is not represented as a human designer signature.

Accepted Fluent 2 alignment:

- Use Fluent's restrained Tab visual language: `Transparent` and `Subtle` appearances, a clear selected indicator, Small/Medium/Large sizing, horizontal and vertical orientation, and distinct hover, pressed, disabled and keyboard-focus-visible states.
- Keep the selected indicator independent from keyboard focus. The selected underline communicates selection; the visible focus ring communicates the current keyboard target. Never encode selection by color alone.
- Keep labels concise, parallel and sentence-case; use a clear accessible name for icon-only controls. Do not register a second Tooltip Popover on a trigger that already owns a menu Popover.
- Keep the strip horizontal by default, avoid wrapping, use logical layout so RTL reverses visual arrow direction, and preserve equivalent Light/Dark treatment.
- Retain the responsive overflow treatment for a small number of displaced tabs. When many tabs would be hidden on a narrow phone, prefer a different composition such as a Dropdown or Accordion rather than making users traverse a long overflow menu.
- Keep links as native navigation anchors. Use tabs only when switching between related panels in the same context.

Deliberate accessibility adaptation for Overflow:

- Fluent 2 explicitly recommends `role="tab"` on a custom overflow menu button so it is announced as part of the TabList. That is the upstream Fluent-specific recommendation; this review does not conceal or relabel it as a menu-button recommendation.
- The current Bluent component does not compose its overflow trigger as a tab. `role="tablist"` is on the visible-item container, while the three-dot control is a sibling trigger that opens a detached `Popover` containing a `MenuList` of `MenuItem`s. It has no corresponding `tabpanel` and is not one of the panel-selection tabs.
- WAI-ARIA APG requires every `role="tab"` to be contained in a `tablist`; it also permits a genuine tab to have a popup menu (`aria-haspopup="menu"`). The APG Menu Button pattern separately defines the semantics for a native button that opens a real `role="menu"` (including `aria-haspopup`, managed `aria-expanded`, and optional `aria-controls`). The current Bluent DOM matches the latter pattern.
- The current Chrome web guidance likewise places a `More tabs` button **outside** the tablist and states that the tablist may contain only tabs. This supports retaining a separate menu button for this composition rather than attaching `role="tab"` to a sibling that is not owned by the tablist.
- Therefore Bluent intentionally retains a native menu button outside the tablist (`aria-haspopup="menu"`, Popover-managed `aria-expanded`, contextual accessible name) and keeps the popup entries as menu items. Do **not** add `role="tab"` to the current sibling trigger or to a `MenuItem` outside the tablist. A future design that makes Overflow a first-class member of the tablist would require a separate DOM/keyboard/selection design review and native screen-reader validation; it is not a one-line ARIA attribute change.
- The selected tab remains in the tablist's roving model; selecting an overflow MenuItem selects the corresponding original panel, closes the menu and restores focus through the shared Popover lifecycle.
- `aria-controls` is emitted by the shared Button/Popover disclosure owner when its target relationship is available; it is validated as a real IDREF when present, but it is not invented as a required attribute where the underlying popup lifecycle does not expose a live target.
- The three-dot icon remains decorative; the owning button gets the contextual name `More tabs` (or `More commands` for Toolbar). Popover owns the disclosure state; Button uses Bluent’s managed-menu-trigger contract so the menu click callback is not bypassed. The trigger does not also receive `Tooltip`: Tooltip and the owning menu independently register Popover behavior on that trigger. The real Chrome/InteractiveServer consumer A/B test timed out at `mousePressed` with both registrations and passed 24/24 after removing only Tooltip; `aria-label` remains the accessible name.

This is a deliberately documented semantic adaptation to Fluent's custom-overflow recommendation, chosen to preserve the WAI-ARIA relationship required by the actual Bluent DOM. It is not a claim that the Fluent recommendation is incorrect or that the markup is identical. References used for this decision: [Fluent 2 TabList guidance](https://fluent2.microsoft.design/components/web/react/core/tablist/usage), [WAI-ARIA APG Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [WAI-ARIA APG Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), and [Chrome modern web guidance — Tabs](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-components/tabs.md).

## 7. Acceptance ledger

- Current-source Release builds for library, Demo.Pages and Demo.SSR; full solution build/tests.
- Focused renderer/contract tests and no public API drift.
- Real Chrome browser interaction across Blazor WebAssembly, including panel focus, keyboard/manual activation, Href navigation, overflow selection and focus return.
- The TabList-specific browser probe currently covers Chrome/Debug WASM. Shared Menu Runtime and MenuList-consumer probes separately cover Chrome Server/WASM. Edge TabList interaction and production-published InteractiveServer TabList acceptance remain independent evidence classes; do not infer them from the shared fixtures.
- Verify horizontal LTR/RTL, vertical, Home/End, wrap, disabled skip, manual activation, Enter/Space, Tab/Shift+Tab and no arrow interception on Href anchors.
- Light/Dark, 320px, zoom, forced-colors browser emulation; native Windows Contrast Themes and spoken AT are separate gates and must not be inferred from browser screenshots or Chromium AX.
- Component showcase and public API/feature/state matrix, canonical docs, task Skill and migration impact entry.
- Penpot board labels must describe the AI review accurately. An AI design decision is not a human maintainer signature; visual pixel-diff acceptance and spoken screen-reader acceptance remain separate.
- Exact-head CI and PR targeting `bluent-v3` must pass before entering Review; Done requires the accepted PR to be merged into `bluent-v3`.

The native Windows Contrast evidence in `docs/v3/quality/evidence/issue-465/README.md` was run on earlier code-bearing head `705c093f`; it does not certify the current no-Tooltip trigger change. Current local Chrome evidence is recorded in the evidence README. Hosted exact-head CI, Edge TabList and native spoken screen-reader evidence remain separate gates.
