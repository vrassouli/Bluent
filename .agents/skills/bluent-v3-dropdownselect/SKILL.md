# Bluent v3 DropdownSelect — Issue #463 task Skill

> **In progress · unreleased.** Use only for `v3/issue-463-dropdownselect`, targeting `bluent-v3`. The current 2.x reference remains authoritative for released consumers.

## Workflow gate — do not bypass

The maintainer issued a narrow one-issue exception for **DropdownSelect #463 only** on 2026-12-07, recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) and [#463](https://github.com/vrassouli/Bluent/issues/463#issuecomment-7482504197). It permits #463 to proceed; it does not authorize #464 or resume the wider post-first-18 queue. Foundations #417/#418/#419/#420/#425 are closed. The #421 Component Lab platform prerequisite was independently accepted on 2026-11-02 ([maintainer decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)) and integrated via #551/#557; #421 remains In Progress for the wider 66-family ledger and is not a blocker to #463. Project #5 Status for #463 is In progress. Preserve all #463-specific design-first, API/Fluent audit, full demo, browser/native accessibility, docs/Skill/migration, branch-isolation and Review/Done requirements.
## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/463
- Canonical v3 reference: `docs/v3/components/dropdown-select.md`
- Design/API contract: `docs/v3/design/DROPDOWNSELECT-DESIGN-AND-API-CONTRACT.md`
- Complete public API/callback/type/asset inventory: `docs/v3/design/DROPDOWNSELECT-API-ASSET-INVENTORY.md`
- Migration ledger: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M49
- Owned Penpot: Bluent v3 Design System, Page 80, `6b3b1721-c479-8045-8009-0f67fd8994bf`; editable anatomy/API, states/placement and accessibility/keyboard/RTL boards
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

The current browser matrix is Chrome/Edge × WebAssembly/production-published InteractiveServer, 156/156 assertions (39/39 per cell). It covers initial multi-value hydration, named listbox/option semantics, ArrowUp/ArrowDown, Home/End, PageUp/PageDown, Enter/Space, virtualization through 100 options, stable disclosure trigger, Escape/focus restoration, outside-click, RTL, 320px no-page-overflow, browser-emulated forced-colors, reduced-motion, real Light/Dark switching in the WASM demo Header, and all 12 public Placement values with actual popup geometry/alignment checks. The placement matrix is centered LTR; viewport-edge/reflow combinations and all-placements RTL geometry are not claimed. Native Windows Contrast Themes, spoken AT, hosted exact-head CI and human design sign-off/pixel parity remain explicit Review gates; do not infer them from browser emulation or Chromium AX.

## Branch/release isolation

All edits stay on `v3/issue-463-dropdownselect`; PR target is `bluent-v3`. Do not merge to `Dev`, `main`, stable branches or 2.x, do not publish NuGet, and do not deploy. The issue stays In progress until exact-head evidence and review are complete; Done requires an accepted/merged PR into `bluent-v3`.

## Internal focus-reference plumbing

- `Button.FocusAsync()` is an internal focus handoff used by `DropdownSelect` after clearing or dismissing a value. Keep its native `ElementReferenceCapture` opt-in through the named cascading value `BluentButtonFocusReference`; only the DropdownSelect trigger Button should request it.
- Ordinary Buttons must retain their original render-tree shape (region sequence 13). The opted-in DropdownSelect trigger captures element reference at sequence 13 and opens its content region at sequence 14. Do not make the capture global, as shared Button rendering is also used by Menu and other components.
