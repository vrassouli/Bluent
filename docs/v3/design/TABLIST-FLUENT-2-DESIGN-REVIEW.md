# TabList #465 — delegated Fluent 2 design review

**Decision:** `AI REVIEWED · APPROVED WITH ADAPTATIONS`

**Date:** 2026-12-10

**Reviewer:** OpenAI assistant, at the maintainer's explicit direction to make the decision against Fluent Design standards.

**Scope:** Bluent v3 TabList/Tab and the shared Overflow trigger behavior in PR #615.

**Not claimed:** independent human designer signature, exact pixel parity, spoken screen-reader acceptance, or a release approval.

## Decision summary

The existing four-board Penpot direction is accepted for Bluent v3 with the semantics and responsive adaptations below. Its visual direction is consistent with Fluent 2's TabList guidance. Fluent explicitly recommends `role=tab` on a custom overflow menu button. Bluent intentionally does not copy that one recommendation because its current trigger is a sibling outside the tablist and opens a real detached MenuList; adding `role=tab` there would violate the WAI-ARIA ownership requirement that a tab be contained in a tablist. The choice is documented as a deliberate deviation, not presented as full upstream semantics parity.

## Fluent 2 visual review

| Review area | Decision | Rationale |
| --- | --- | --- |
| Appearance | Approve Transparent and Subtle variants | Both use restrained tab chrome and keep emphasis on content/selection. |
| Selection | Approve the selected underline | The persistent indicator makes the selected panel clear without filling the whole tab. |
| Focus | Approve a distinct visible focus ring | Focus and selection are different states and remain visually distinguishable. |
| Density/sizing | Approve Small, Medium and Large | These map to existing Bluent size vocabulary without adding a new public density axis. |
| Orientation | Approve horizontal default and vertical composition | Fluent supports horizontal/vertical tabs; Bluent retains its logical-direction implementation. |
| Labels | Approve concise, parallel, sentence-case labels | Long labels reduce scanability and consume tab-strip width. |
| Overflow | Approve overflow for a small amount of excess content | The strip remains single-line; excess items are discoverable from one contextual control. |
| Responsive behavior | Approve 320px and reflow examples with a usage caveat | If many tabs would be hidden on a phone, Fluent guidance recommends considering a Dropdown or Accordion composition instead of forcing users through a long overflow list. |
| Themes/direction | Approve Light/Dark and LTR/RTL boards | Colors and layout use theme/logical-direction behavior; directional navigation follows visual order. |
| Navigation | Approve native Href anchors as a distinct composition | Tabs switch related in-page panels; route changes should remain links, not panel tabs. |

## Overflow semantics adaptation

Fluent 2's TabList usage guidance says: when creating a custom overflow menu button, include `role="tab"` on the button so screen readers identify it as a tab. This review treats that as a real upstream recommendation and records a deliberate Bluent deviation.

The deciding factor is the actual composition and ownership in Bluent:

- `role="tablist"` is applied to the visible-item container. The Overflow trigger is a sibling outside that container.
- The trigger opens a detached `Popover` containing a `MenuList`; the entries are `MenuItem`s. The trigger itself does not label a corresponding `tabpanel` and is not one of the panel-selection tabs.
- WAI-ARIA APG requires a `role="tab"` element to be contained by a `role="tablist"`. APG allows a genuine tab to have an associated popup menu (`aria-haspopup="menu"`), but that is not the current Bluent sibling-trigger composition.
- The WAI-ARIA Menu Button pattern fits the rendered markup directly: native `button`, `aria-haspopup="menu"`, Popover-managed `aria-expanded`, and an optional `aria-controls` to the menu surface. Chrome's modern web Tabs guidance also shows a `More tabs` button outside the tablist and notes that the tablist may contain only tabs.

The decision is therefore:

1. Keep the visible panel items as `role="tab"` children of the `role="tablist"` with their reciprocal tab/panel ID references.
2. Keep the Overflow trigger as a native menu button outside the tablist. Give it a contextual accessible name (`More tabs` for TabList; `More commands` for Toolbar), `aria-haspopup="menu"`, and Popover-managed `aria-expanded`. Do not register a separate Tooltip Popover on this same trigger.
3. Button uses Bluent's existing `BluentButtonManagedMenuTrigger` cascade so its click callback delegates to the parent Popover. Popover remains the owner of the disclosure state and dismissal/focus-return lifecycle.
4. Keep popup `role="menu"` and items `role="menuitem"`. Do not put `role="tab"` on the current sibling trigger or detached MenuItems.
5. The three-dot glyph is decorative; the button carries the accessible name. A separate Tooltip is intentionally omitted: Bluent’s Tooltip service registers an independent Popover on the same trigger already owned by the menu Popover. The two registrations competed during pointer activation. An A/B rerun of the real Chrome/InteractiveServer consumer probe changed from a CDP `mousePressed` timeout to 24/24 passing after removing only the Tooltip parameter; the `aria-label` remains. When `aria-controls` is emitted, its value must resolve to the actual Popover surface; it remains optional where the lifecycle does not expose the live target.
6. Selecting an overflow `MenuItem` selects the original panel, closes the Popover and restores focus through the shared Popover implementation.

A future Fluent-exact implementation that moves the overflow trigger into the tablist as a tab would be a different component/DOM design: it would need a defined selection/panel model, roving tabindex integration, popup keyboard behavior and real screen-reader validation. It must not be introduced by adding a lone `role="tab"` attribute to the current sibling button.

This preserves the Fluent visual treatment while deliberately following the WAI-ARIA patterns for the DOM Bluent actually renders. It is not a claim that the Fluent recommendation is incorrect or that Bluent has exact upstream semantic parity.

## Product/API boundaries

No public TabList or Tab parameters are added. The shared Overflow customization is `private protected`; it does not add a consumer-facing API. Href navigation remains anchors. No new mobile-only tab dropdown API is introduced. Guidance for consumers is documented instead: where a phone would hide many tab options, consider composing a Dropdown or Accordion.

## Evidence and limits

- Existing Penpot file: **Bluent v3 Design System**, page 44, four editable boards listed in `docs/v3/components/tab-list.md`.
- Saved Penpot revision 1123 predates this decision and is still titled `DRAFT NOT APPROVED`; the revision title itself must not be presented as a design sign-off. This record captures the agent-authored decision under the maintainer's delegation.
- Latest local source evidence is recorded in `docs/v3/quality/evidence/issue-465/README.md`: TabList Chrome/WASM 35/35, Menu Runtime Chrome Server and WASM 40/40 each, and MenuList consumer Chrome Server and WASM 24/24 each. These runs include the corrected no-Tooltip Overflow trigger. Hosted exact-head CI and native Windows/AT gates remain separate.
- Spoken Narrator/NVDA/VoiceOver acceptance and screenshot pixel-diff parity are separate and are not inferred from this review.

## References

- [Fluent 2 — TabList usage](https://fluent2.microsoft.design/components/web/react/core/tablist/usage)
- [Fluent 2 — Accessibility](https://fluent2.microsoft.design/accessibility)
- [WAI-ARIA Authoring Practices — Tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [WAI-ARIA Authoring Practices — Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- [Chrome modern web guidance — Tabs](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/ui-components/tabs.md)

## 2026-12-10 current-head native accessibility evidence

The implementation now has direct native OS and screen-reader evidence on exact task SHA `4916d47db38cfeff0d920270318929b3072ebdd5`:

- Windows 11 Pro build 28000 / Edge 158.0.4370.61 with actual OS High Contrast Black and White: 35/35 assertions in each theme. `forced-colors: active` and `prefers-contrast: more` came from the native OS; DevTools forced-colors emulation was not used. Original Windows accessibility flags/theme were restored and read back after each run.
- NVDA 2026.3.2 generated and logged real speech events during native UI Automation of tabs and overflow. Announcements include the tab control name, tab labels and positions, selected state, the `More tabs` menu-button role, the `Menu` role, and the selected hidden tab after menu activation.
- The host has no default audio device; NVDA speech generation is evidenced, but physical audible playback is not. This is not a claim of independent designer sign-off or pixel-diff parity.

The full reports, transcript and Windows captures are maintained in `docs/v3/quality/evidence/issue-465/README.md` and the adjacent evidence files.
