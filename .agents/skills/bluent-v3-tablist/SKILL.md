# Bluent v3 TabList — #465 task handoff (unreleased)

> **Task-branch only.** Work belongs to `v3/issue-465-tablist` and PRs target `bluent-v3`. The existing 2.x consumer reference remains authoritative for released users. The design decision is AI reviewed and approved with documented Fluent 2 / WAI-ARIA adaptations; this is not a human designer signature or pixel-diff certification.

## Source of truth

1. [Canonical v3 TabList reference](../../../docs/v3/components/tab-list.md).
2. [Design/API contract](../../../docs/v3/design/TABLIST-DESIGN-AND-API-CONTRACT.md).
3. [Issue #465](https://github.com/vrassouli/Bluent/issues/465) and task PR.
4. Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `de793d21-d0c9-803a-8008-d6b84869ec73`; boards are listed in the canonical reference.
5. Source: `src/Bluent.UI/Components/TabListComponent/`, `src/Bluent.UI/Components/OverflowComponent/`, `src/Bluent.UI.Scripts/src/TabList/`, `src/Bluent.UI/Interops/TabListKeyboardInterop.cs`.
6. Demo: `/components/tablists`, `src/Bluent.UI.Demo.Pages/Pages/Components/TabLists.razor`.
7. Renderer tests: `tests/RegexSampleGeneratorTest/TabListRenderSemanticsTests.cs`.

## API contract

- `TabList` direct parameters: Appearance, Size, SelectedIndex, SelectedIndexChanged, OnTabAdded, EmptyContent. Inherit ChildContent and Orientation from Overflow and the common Bluent component/Tooltip base.
- `Tab` direct parameters: Text, MenuLabel, Icon, Href, Match, Data, DeferredLoading, OnClick, Orientation, ChildContent and Actions.
- Do not invent a new Disabled, Label, activation-mode, keyboard or panel parameter. `disabled` remains a native unmatched attribute.
- Do not edit `docs/components/tab-list.md`; that is the existing 2.x consumer reference. Use the `docs/v3/` tree for task-branch documentation.

## Semantics rules

- Panel TabLists consist of panel tabs without Href. Visible tabs are native buttons with tab roles and roving tabindex; panels use reciprocal IDREFs. A tab with no ChildContent has no empty panel or dangling aria-controls.
- Panel tab stops are conditional: visible text/data-only panels get tabindex=0; panels with sequentially focusable descendants get tabindex=-1 so Tab enters the first descendant control/link; hidden panels get tabindex=-1. The host-scoped MutationObserver watches panel child/visibility/focusability changes and is disposed with TabList.
- Href is route navigation: preserve native anchors and aria-current. If Text is empty, MenuLabel supplies aria-label unless the consumer already supplies aria-label; keep MenuLabel as the overflow title and do not render it as visible text in the primary strip. A Href list is not a panel tablist. Do not mix Href navigation and panel tabs in the same list.
- Keyboard activation is manual: arrows/Home/End move focus only; Enter/Space and pointer clicks select. Do not eagerly activate while DeferredLoading content is pending.
- Horizontal ArrowLeft/Right follows visual order and reverses for RTL; vertical uses Up/Down; Home/End wrap navigation semantics skip disabled and overflow-hidden tabs.
- The Overflow trigger is a named menu button (`aria-haspopup="menu"`, Popover-managed `aria-expanded`, `aria-label="More tabs"`). Do not also set the inherited `Tooltip` on this button: the tooltip service registers another Popover on the same trigger, competing with the menu Popover and preventing real pointer activation. Shared Button must receive the `BluentButtonManagedMenuTrigger` cascade so the click is delegated to the owning Popover. The trigger remains outside `role=tablist` and is not a `role=tab`; although Fluent 2 recommends a tab-like custom overflow trigger, Bluent deliberately keeps the WAI-ARIA menu-button pattern for its detached Popover/MenuList composition. See [the decision record](../../../docs/v3/design/TABLIST-FLUENT-2-DESIGN-REVIEW.md).
- Overflow Popover/MenuList owns popup, close, dismissal and focus return. Overflow MenuItem representations are menu items, never a second `role=tab`. `aria-controls` is optional; when emitted, its IDREF must resolve to the actual live Popover surface.
- JS listeners are scoped to the TabList host and disposed. Do not add document-global listeners or a competing popup/focus engine.
- Do not infer native Windows Contrast Themes or spoken screen-reader acceptance from Chromium AX or browser forced-colors emulation.

## Verification commands

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TabListRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
node scripts/quality/probe_v3_tablist.mjs  # Chrome + actual local Blazor WebAssembly page; see evidence README
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

The pre-review baseline local Chrome/WebAssembly probe is **31/31 assertions passed**, including interactive-panel Tab entry, Home/End, Space, Shift+Tab re-entry, dark color-scheme and browser-emulated forced-colors focus visibility. The host and evidence scope are documented in `docs/v3/quality/evidence/issue-465/README.md`. A successful HtmlRenderer test or Release build does not prove production InteractiveServer, Edge, design parity, native OS contrast or spoken AT. Record those evidence classes separately.

## Fluent 2 design decision — 2026-12-10

**AI REVIEWED · APPROVED WITH ADAPTATIONS.** Visual direction follows Fluent 2 Transparent/Subtle appearances, selected underline, separate visible focus ring, concise labels, horizontal-first/no-wrap layout, vertical option, RTL logical order, Light/Dark and responsive behavior. Overflow keeps the real menu-button/MenuList composition: do not copy the Fluent sample's tab-like overflow trigger into Bluent, because this trigger owns a menu surface rather than a panel. When many tabs would be hidden at phone width, guide consumers toward Dropdown/Accordion composition. See [the full decision record](../../../docs/v3/design/TABLIST-FLUENT-2-DESIGN-REVIEW.md). This is an agent-authored design review, not a human designer or spoken-AT sign-off.

## Release isolation

Never merge into `Dev`, `main`, stable/release branches or 2.x. Never publish NuGet packages or deploy the task branch. Issue #465 remains In Progress until the family-level acceptance checklist is complete, the owner decision is recorded, exact-head CI passes and the PR is accepted/merged to `bluent-v3`.

## Current-head native accessibility evidence — 2026-12-10

Exact source SHA `4916d47db38cfeff0d920270318929b3072ebdd5` was tested on Windows 11 Pro build 28000 / Edge 158.0.4370.61. Actual OS High Contrast Black and White each passed 35/35; native `forced-colors: active` and `prefers-contrast: more` were observed without DevTools forced-colors emulation. The runner restores and verifies the original Windows accessibility state after every run. See `docs/v3/quality/evidence/issue-465/windows-edge-native-hc-{black,white}-report.json` and the five screenshots per theme.

NVDA 2026.3.2 (`nvda_noUIAccess`) produced real speech-engine events during native Windows UI Automation of the TabList. The retained transcript confirms group label, tab labels/positions/selected state, `More tabs` menu-button, popup menu, and selection of hidden `Conditions`. No audio output device was available, so audible speaker/headphone playback is not claimed. See `windows-edge-nvda-tablist-report.json` and `windows-edge-nvda-tablist-speech.txt` in the same evidence folder.

Exact-head hosted CI on this evidence source SHA passed 68/68 checks. Evidence/doc-only changes after it must be validated again on the resulting new PR head. The issue stays isolated on this task branch and is not merged/published to stable 2.x.
