# Bluent v3 Accordion (#469) — task handoff

> **Implementation and delegated design review complete · unreleased · task branch only.** This Skill is specific to Accordion #469. It does not resume the wider Component Lab queue or authorize child issue #507 AccordionPanel.

## Source of truth

1. [Issue #469](https://github.com/vrassouli/Bluent/issues/469) and the actual Status field in GitHub Project #5.
2. [Canonical v3 Accordion reference](../../../docs/v3/components/accordion.md).
3. [Fluent design/API contract](../../../docs/v3/design/ACCORDION-DESIGN-AND-API-CONTRACT.md).
4. [Public API and asset inventory](../../../docs/v3/design/ACCORDION-API-ASSET-INVENTORY.md).
5. [Compiled public API migration review](../../../docs/v3/design/ACCORDION-API-MIGRATION-REVIEW.md).
6. [Migration ledger M58](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
7. [Quality evidence](../../../docs/v3/quality/evidence/issue-469/README.md).
8. Editable Figma fallback: [working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc); [anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3), [states/themes/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40), [keyboard/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91), [16-variant component set](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179). This proposal received a delegated source/API/interaction parity audit under explicit user direction; see [Accordion Design Review](../../../docs/v3/design/ACCORDION-DESIGN-REVIEW.md). No independent designer signature or pixel-diff certification is claimed.
9. Source: `src/Bluent.UI/Components/AccordionComponent/`; style: `src/Bluent.UI/Styles/Components/_accordion.scss`; showcase: `/components/accordions`.

## Isolation and workflow

- Branch: `v3/issue-469-accordion`, created from `bluent-v3`.
- PR target must be `bluent-v3`; never merge/cherry-pick into `Dev`, `main`, stable or 2.x.
- #469 is in Project #5 **In progress**.
- A maintainer-recorded narrow exception on #469/#552 permits #469 only. #421 remains In progress for the broad 66-family coverage ledger. Do not start #507 or any other queue family from this authorization.
- Preserve normal lifecycle Backlog → Ready → In progress → Review → Done. Review requires a real PR plus evidence; Done requires acceptance and merge into bluent-v3.
- Do not publish, deploy, release or change stable 2.x files/packages.
- Earlier issue-466 NavList native Windows probe files are preserved in stash `preserve issue-466 native Windows probe before issue-469`. Do not pop/clear or discard that unrelated stash.

## Public source contract

### Accordion

- `ChildContent : RenderFragment?`
- `HeaderAction : AccordionHeaderAction`, default `Expand`; values `Expand` and `Toggle`.
- `Multiple : bool`, default false.

### AccordionPanel

- `Header : string` (required)
- `HeaderIcon : IconDefinition?`
- `HeaderAction : RenderFragment?` (independent sibling action region)
- `ChildContent : RenderFragment?`
- `HeadingLevel : int`, the single additive #469 parameter, default 3, clamped to 1–6
- `Expanded : bool`, `ExpandedChanged : EventCallback<bool>`
- `DeferredLoading : bool`
- `PanelClasses`, `ExpandedClasses`, `CollapsedClasses`, `ExpandedHeaderClasses`, `CollapsedHeaderClasses`
- Methods: `Expand()`, `Collapse()`, `Toggle()`

Both components keep inherited BluentUiComponentBase / BluentComponentBase attributes: computed `Id`, `Class`, `Style`, unmatched attributes and Tooltip members (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`), plus the shared base methods. Do not omit inherited members from the full API inventory.

No other Size, Density, Disabled, Loading, Error, Orientation, group-selection or keyboard API is allowed in this issue without a separately approved product decision.

## Non-negotiable behavior

- Disclosure header is a native `button type=button` inside a semantic heading container; the button is the heading's only child element.
- The trigger exposes `aria-expanded`, a stable `aria-controls`, and `aria-disabled=true` only when expanded in non-collapsible `Expand` mode (still remains in Tab order).
- Panel shell always remains in the DOM with stable `id` and reciprocal `aria-labelledby`; `hidden` controls visibility.
- `DeferredLoading` controls only ChildContent. Collapsing removes the child subtree; next expansion mounts it again.
- `HeaderAction` is a sibling of the disclosure button and has no shared handler/bubbling toggle.
- `Multiple=false`: expanding one panel collapses any other currently expanded sibling. `Multiple=true`: several may remain open; omit per-panel `role=region` landmarks to avoid landmark proliferation.
- Single-open mode may expose labelled `role=region` panels.
- Expand/Collapse/Toggle are idempotent and ExpandedChanged fires only for real state transitions.
- Browser-native Tab/Shift+Tab/Enter/Space behavior; no custom arrow keys, roving tabindex or focus trap.
- CSS uses approved #418 semantic/theme tokens only. Figma-local draft tokens must not become product CSS/global tokens.
- Logical layout for RTL, visible focus, forced-colors Highlight fallback, reduced-motion handling, text wrapping without horizontal page overflow.
- No JS module or new font/icon asset.

## Verification (2026-12-11)

- Focused HtmlRenderer tests: 13/13 pass.
- Full Bluent.sln Release build: pass, 0 warnings / 0 errors.
- Full Bluent.sln test suite: 557 passed, 0 failed, 0 skipped.
- Demo WASM Debug and SSR Release builds: both pass with 0 warnings / 0 errors.
- Sass compilation: passed; upstream Bootstrap/legacy Sass deprecation warnings remain.
- Real browser matrix: **88/88** local assertions across Chrome/Edge × Debug WebAssembly/Production-published InteractiveServer; the two Server jobs also verified live SignalR WebSocket 101. Evidence JSON and responsive screenshots are under `docs/v3/quality/evidence/issue-469/browser/`.
- V3 docs/skills/quality contracts, Component Lab, API inventory and 367-file Markdown link scan: pass.
- Native Windows High Contrast Black and White: **16/16** headed Edge assertions with real OS forced-colors and exact restoration of the original OS settings.
- Spoken assistive technology: **8/8** with NVDA 2026.3.2, actual Speech Viewer/debug speech events and native Tab/Enter to the independent HeaderAction. This does not infer VoiceOver/Narrator cross-platform coverage.
- Delegated Figma design parity audit: accepted; independent signature/pixel-diff is not claimed.
- Exact-head hosted CI must be rerun after the final evidence commit; PR #621 remains Draft until that new head passes.

Use the evidence log for the current gate status. Do not infer native/spoken AT acceptance from HtmlRenderer or browser accessibility-tree output.

## Local commands

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AccordionRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
powershell -NoProfile -File scripts/quality/run_v3_accordion_native_highcontrast.ps1
powershell -NoProfile -File scripts/quality/run_v3_accordion_nvda.ps1
```

Update this Skill, canonical reference, API/asset inventory, evidence, migration ledger and the #469 issue/PR together whenever the accepted public contract or verification results change. Never mark #469 Done just because local tests/builds pass.
