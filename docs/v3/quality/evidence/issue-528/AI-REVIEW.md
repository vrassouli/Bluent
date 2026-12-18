# Issue #528 — delegated AI review

**Review type:** AI-performed source, API, design-contract, accessibility and delivery review.
**Branch:** `v3/issue-528-toolbar-button-item` → `bluent-v3`
**Core implementation validation:** commit `db34a26d` (rebased onto the latest `origin/bluent-v3`; the generated Component Lab queue was synchronized in a follow-up commit).

**Status:** Local implementation and delegated AI review complete; PR #697 is open. Hosted exact-head CI is rerunning after the canonical Component Lab queue was regenerated from inventory. Merge remains pending.

## Scope and evidence reviewed

- Reviewed the existing Razor markup/code-behind and inherited `BluentUiComponentBase` behavior.
- Verified the unchanged six-property public API, namespace, base class, enum values, three rendering paths, `Popover` ownership, and non-membership in `OverflowItemComponentBase` / v3 `Toolbar`.
- Inspected the related #411 history; it contains no independent `ToolbarButtonItem` regression beyond the task's need to preserve its compatibility surface.
- Reviewed the owned Penpot file **Bluent v3 Design System**, page 113 (`a65f3fc3-f6d0-80b7-8009-1caa201f0e50`), board `a65f3fc3-f6d0-80b7-8009-1caa203ad97d`. Retained export: `toolbar-button-item-penpot.svg`.
- Reviewed canonical component docs, design/API contract, public API/asset inventory, migration M99, demo, task Skill, source inventory and test evidence.
- Regenerated `docs/v3/quality/COMPONENT-LAB-FAMILY-QUEUE.json` from canonical inventory after the reference and demo made two more Toolbar-family evidence paths discoverable. The 66/18/16 counts and all acceptance flags remain unchanged; the Component Lab source/queue contract now passes.

## Findings and remediation

| Severity | Finding | Resolution |
| --- | --- | --- |
| High | Split composition placed the caller ID on both command and Popover trigger, producing duplicate DOM IDs. | The ID is retained on the trigger only; a cached filtered attribute map removes only the exact lowercase `id` from the primary action without mutating caller attributes. |
| High | Split dropdown trigger did not mirror the primary button's native disabled state. | HTML Boolean attribute behavior is mirrored: `true` and any non-null string (including `"false"`) disable; Boolean `false` and null enable. |
| High | This legacy component emitted only `toolbar-button`, while shared v3 styling targeted `bui-toolbar-button`; focus and common appearance styling therefore missed the component. | Both classes are now emitted. The legacy hook remains for consumer compatibility; the shared v3 hook enables styles. |
| High | Base toolbar button styles removed browser outline without a visible keyboard `:focus-visible` replacement. | Added 2px focus outline, Dark-theme color, browser-emulated Forced Colors system colors and Reduced Motion transition suppression. |
| Medium | `MenuLabel` is public but unused by existing component markup; generic `Dropdown` has no menu semantics. | Public API is preserved without invented behavior. Docs/demo state that icon-only controls require caller-supplied ARIA naming and `MenuList` must be composed explicitly for menu semantics. |
| Medium | Existing verification did not prove rendered shared styles reached this legacy component. | Added a dual-class contract assertion and live Chrome checks over all 28 rendered controls. |

## Acceptance review

| Area | Result |
| --- | --- |
| Direct public API / defaults / namespace / inheritance | Verified; no CLR API change |
| Simple, dropdown-only and split native-button composition | Verified in renderer and browser evidence |
| ID ownership / attribute preservation / disabled semantics | Focused tests 10/10 and browser assertions pass |
| `MenuLabel` and generic Dropdown semantics | Preserved and documented; no false role/name claims |
| Demo coverage | All three appearances × three render paths, callbacks, disabled, RTL, icon-only ARIA; inherited class/style and rich Tooltip sample |
| Responsive page width | Chrome 320px viewport; document/body remain 320px; code example scrolls inside its own bounded container |
| Keyboard focus / Light / Dark | Chrome reports 2px solid `:focus-visible` ring in both themes |
| Forced Colors / Reduced Motion | Chromium media emulation passes; this is not native OS validation |
| WebAssembly interactions | Prior 14/14 focused interaction probe plus final 8/8 focus/style/accessibility probe |
| Release InteractiveServer | 8/8 on the validated task head: SignalR handshake 101, 28/28 dual-class rendering, split ID/disabled, Save/Schedule/New row callbacks, both Popover variants and generic-role boundary |
| Native Windows Contrast Themes / spoken screen reader | Not performed; no claim made |
| Independent human designer sign-off / pixel-diff | Not performed; Penpot board remains AI engineering draft |
| Hosted exact-head CI / PR / merge | Pending |

## Local validation snapshot

- `ToolbarButtonItemContractTests`: 10/10 passed.
- Full `Bluent.sln` Release build: 0 warnings / 0 errors.
- Full Release solution tests: 920/920 passed, 0 failed, 0 skipped.
- Release `Bluent.UI.Demo.SSR` host build: 0 warnings / 0 errors.
- v3 docs contract: PASS (0 findings); Skill contract: PASS (7 files, 0 errors); Markdown links: 564 files checked; public inventory audit: PASS; inventory unit tests: 20/20.
- Chrome Headless Debug WebAssembly interaction probe: 14/14 passed.
- Chrome Headless Debug WebAssembly focus/style/accessibility probe: 8/8 passed, no console/exception signals.
- Chrome Headless Release InteractiveServer probe: 8/8 passed, no console/exception/HTTP error signals; SignalR handshake 101.

Hosted exact-head CI must pass on the queue-sync follow-up commit before merge.

## Review limitations

This is an AI-performed engineering review, not an independent human review or design signature. Browser-emulated Forced Colors is not native Windows Contrast Themes. Spoken Narrator/NVDA/VoiceOver acceptance was not run. No pixel-diff certification or blanket WCAG conformance claim is made.
