# Bluent v3 DropdownSelect — Issue #463 task Skill

> **In progress · locally verified · hosted CI gated · unreleased.** Use only for `v3/issue-463-dropdownselect`, targeting `bluent-v3`. The current 2.x reference remains authoritative for released consumers.

## Workflow gate — do not bypass

The maintainer issued a narrow one-issue exception for **DropdownSelect #463 only** on 2026-12-07, recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) and [#463](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197). It permits #463 to proceed; it does not authorize #464 or resume the wider post-first-18 queue. Foundations #417/#418/#419/#420/#425 are closed. The #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([maintainer decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)) and integrated via #551/#557; #421 remains In Progress for the wider 66-family ledger and is not a blocker to #463. Project #5 Status for #463 is In progress. Preserve all #463-specific design-first, API/Fluent audit, full demo, browser/native accessibility, docs/Skill/migration, branch-isolation and Review/Done requirements.
## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/463
- Canonical v3 reference: `docs/v3/components/dropdown-select.md`
- Design/API contract: `docs/v3/design/DROPDOWNSELECT-DESIGN-AND-API-CONTRACT.md`
- Complete public API/callback/type/asset inventory: `docs/v3/design/DROPDOWNSELECT-API-ASSET-INVENTORY.md`
- Migration ledger: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M49
- Owned Penpot: Bluent v3 Design System, Page 80, `6b3b1721-c479-8045-8009-0f67fd8994bf`; four editable boards including implementation parity/native accessibility evidence (`b6acb7b9-393b-80c1-8009-106cf2aaad91`)
- Source: `src/Bluent.UI/Components/DropdownSelectComponent/`
- Wrapper: `src/Bluent.UI/Components/DropdownListComponent/`
- Styles/resources: `src/Bluent.UI/Styles/Components/_dropdown-select.scss` and `DropdownSelectComponent/Resources/`
- Demo: `/components/dropdown-selects`, `src/Bluent.UI.Demo.Pages/Pages/Components/DropdownSelects.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/DropdownSelectRenderSemanticsTests.cs`

## API contract

- `DropdownSelect<TValue>` direct parameters: `DropdownPlacement`, `CanClear`, `EmptyMessage`, `Dropdown`, `Options`, `ClearOption`; public methods `Close()` and `Refresh()`.
- `DropdownOption<TValue>` is the public `(Text, Value)` record.
- `DropdownList<TItem,TValue>` owns data providers, filtering, virtualized list rendering, Value/Values binding and selection callbacks.
- `DropdownList` overrides the already inherited public `DisposeAsync(): ValueTask` only to detach its wrapper-owned keyboard listeners and JS module before calling base cleanup; this does not add a new consumer invocation contract.
- Keep the 2.x-compatible public parameter surface unless an accepted issue explicitly changes it. Do not add a direct Size, Density, Search, Filter, Multiple or ItemsProvider parameter to DropdownSelect.

## Non-negotiable behavior

- Use a native Button as the Popover trigger and set `AccessibleTriggerState=true`.
- The generic popup fragment owns its semantic role/name and content-specific keyboard model. Popover owns placement and dismissal/focus lifecycle; it does not impose a listbox/menu role, focus trap or generic arrow-key behavior.
- `DropdownList` is the explicit listbox composition: its virtualized surface has `role=listbox`, each row has `role=option`, `aria-selected`, position/set size and a valid `aria-activedescendant`. Blazor manages ArrowUp/ArrowDown, Home/End, PageUp/PageDown and Enter/Space without adding generic keyboard behavior to Popover or ItemsList. Custom ItemContent must be presentational, with no nested interactive controls.
- Keep trigger, Tag dismiss buttons and clear buttons as sibling controls; never nest interactive controls.
- Single clear and multi Tag dismissal must be separately named and localized. `CanClear=false` and `DropdownList.HideClear=true` suppress both forms.
- Parent owns Options/Value/Values. Clear/dismiss callbacks request a change; they do not mutate the external selection model.
- Hydrate externally supplied multi `Values` through `ItemProvider`. Emit detached arrays for collection callbacks.
- Restore focus to the connected trigger after clear/dismiss and single selection close where applicable.
- Keep `SelectField` native-select semantics distinct; keep filtering inside DropdownList.
- Preserve the existing single 32px base visual size; add no public Size/Density API or global token.
- Trigger/clear Buttons retain the established brand-coloured Button focus ring. The listbox viewport uses the Button focus-ring token with a dark-theme fallback; never replace the Button ring with neutral Focus2.
- English and fa-IR resources remain aligned; CSS uses logical properties, forced-colors system values and reduced-motion behavior.

## Verification

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DropdownSelectRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

The current browser matrix is Chrome/Edge × WebAssembly/production-published InteractiveServer, 156/156 assertions (39/39 per cell). It covers initial multi-value hydration, named listbox/option semantics, keyboard navigation/virtualization, Escape/focus restoration, outside-click, RTL, 320px no-page-overflow, browser-emulated forced-colors, reduced-motion, Light/Dark switching in the WASM demo Header, and all 12 public Placement values with actual popup geometry/alignment checks. The placement matrix is centered LTR; viewport-edge/reflow combinations and all-placements RTL geometry are not claimed. Native High Contrast White passes 38/38; High Contrast Black is 37/38 because Edge did not expose native forced-colors. Current-head NVDA UI Automation observed the interaction/focus sequence, but Speech Viewer recorded no usable announcement text, so spoken AT acceptance is not passed. Hosted exact-head CI and design/pixel-parity acceptance remain gates.

## Branch/release isolation

All edits stay on `v3/issue-463-dropdownselect`; PR target is `bluent-v3`. Do not merge to `Dev`, `main`, stable branches or 2.x, do not publish NuGet, and do not deploy. The issue stays In progress until exact-head evidence and review are complete; Done requires an accepted/merged PR into `bluent-v3`.

## Internal focus-reference plumbing

- `Button.FocusAsync()` is an internal focus handoff used by `DropdownSelect` after clearing or dismissing a value. Keep its native `ElementReferenceCapture` opt-in by the existing `data-bui-dropdown-select-trigger` unmatched attribute; do not capture every Button and do not insert an extra cascading wrapper around the Popover trigger.
- Ordinary Buttons must retain their original render-tree shape (region sequence 13). Only the DropdownSelect trigger requests the element reference at sequence 13 and opens its content region at sequence 14.


## 2026-12-08 implementation and accessibility verification

- Popover's managed disclosure record follows the current trigger element and reconciles JS-owned `aria-expanded` / `aria-controls` after Blazor Server DOM replacement. Shared Button element capture is opt-in via the existing DropdownSelect trigger marker; never add a cascading wrapper around the Popover trigger.
- DropdownSelect browser matrix: 156/156 (Chrome/Edge × Server/WASM). Shared root Menu Edge / production-published InteractiveServer regression after the Popover fix: 120/120 across three independent 40/40 runs; this is a repeated single-cell regression, not a four-cell Menu matrix. Popover JS bundle contract 28 tests; foundation compatibility 5 tests. Full Release solution: 0 warnings/errors, 494/494 tests.
- Post-Popover-fix NVDA 2026.3.2 rerun on Edge / production InteractiveServer: UI Automation observed the named trigger, filter edit, listbox/options, active option and trigger focus after Escape; Speech Viewer captured no usable announcement text (0/4 required tokens), so spoken AT acceptance is **not passed**. An earlier pre-fix 39/39 scripted run is historical only. Temporary NVDA profile/process were removed and the user's config stayed unchanged.
- Native Windows High Contrast White on headed Edge / production InteractiveServer: 38/38, including `forced-colors: active` and a visible 2px system-colored focus outline. High Contrast Black: 37/38; Windows API readback reported Black but Edge returned `forced-colors: false` / `prefers-contrast: false`, so native Black contrast is **not verified**. Both runs restored the original Windows state (flags=127, High Contrast White).
- Native reports/screenshots live in `docs/v3/quality/evidence/issue-463/native-nvda/` and `native-windows-high-contrast/{black,white}/`. Editable implementation evidence is Penpot Page 80, board `b6acb7b9-393b-80c1-8009-106cf2aaad91`.
- Coverage limits remain explicit: all 12 placements are tested in centered LTR geometry, not all viewport-edge collisions or every RTL placement; no Narrator/VoiceOver or physical-keyboard claim. Recheck exact-head hosted CI after every push.
