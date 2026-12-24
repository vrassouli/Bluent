# Bluent v3 Card — #452 task handoff (merged into bluent-v3)

> **Integrated into the unreleased v3 line.** Issue [#452](https://github.com/vrassouli/Bluent/issues/452) is closed; PR [#591](https://github.com/vrassouli/Bluent/pull/591) was squash-merged into `bluent-v3` on 2026-12-05 as `09e1a6aa7b0ed58a96209cf49015d4b810084cbf`. The source implementation remains unreleased pending the separate Bluent v3 release decision. The released 2.x Card reference remains authoritative for current consumers.

## Sources of truth

- Integration PR: [#591](https://github.com/vrassouli/Bluent/pull/591), base `bluent-v3`; merged commit `09e1a6aa7b0ed58a96209cf49015d4b810084cbf` (2026-12-05). The task issue is closed. Retained implementation/evidence head `5cf8aba12782eef2a280b361a49f1deaf79a227b` passed **56/56 hosted check runs**, including the `de-DE` and `fa-IR` SelectField Chrome/InteractiveServer checks. Do not reopen or use the old task branch for unrelated work; continue family-level migration review on its own task branch.

1. [Canonical Card implementation record](../../../docs/v3/components/card.md) — source-backed API, composition, semantics, styling, demo and local evidence.
2. [Card design/API contract](../../../docs/v3/design/CARD-DESIGN-AND-API-CONTRACT.md) — Fluent 2 mapping, semantic decisions, Figma provenance and outstanding visual acceptance gates.
3. [Issue #452](https://github.com/vrassouli/Bluent/issues/452) — task acceptance and workflow.
4. Figma fallback: [Bluent v3 working design file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc). On existing page node `14:2`, editable Card boards are `161:2` (anatomy/API), `161:79` (appearances/size/theme), and `161:145` (interaction/a11y/RTL); Card specimen component node `161:10`. Penpot was unavailable during this task. The Figma Starter plan was at its three-page limit, so no page was deleted or replaced. Following delegated technical review on 2026-12-05, all three boards are labeled **AI REVIEWED · V3 PROPOSAL** for API, anatomy, semantics, keyboard/focus, disabled behavior, variants, RTL and responsive constraints. Roboto remains a temporary preview because Segoe UI is unavailable; typography and pixel-diff parity are not approved, and no independent human sign-off is claimed.
5. Main component source: `src/Bluent.UI/Components/CardComponent/Card.cs`; child components in the same folder.
6. Styles: `src/Bluent.UI/Styles/Components/_card.scss`; JS keyboard module: `src/Bluent.UI.Scripts/src/Card/CardKeyboard.ts`, exported from `src/Bluent.UI.Scripts/src/index.ts`.
7. Showcase: `/components/cards`, `src/Bluent.UI.Demo.Pages/Pages/Components/Cards.razor`.
8. Focused renderer tests: `tests/RegexSampleGeneratorTest/CardRenderSemanticsTests.cs`.

## API and composition rules

- Package / namespace: `Bluent.UI` / `Bluent.UI.Components`.
- Direct parameters: `Orientation`, `Size`, `Appearance`, `ChildContent`, `OnClick`, `Selected`, `SelectedChanged`, `Href`.
- Inherited members: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`.
- Existing enum values only: `CardOrientation.Vertical/Horizontal`; `CardSize.Small/Medium/Large`; `CardAppearance.Filled/FilledAlternative/Outline/Subtle`.
- Child slots: `CardHeader` provides `Image`, `Header`, `Description`, `Action` fragments and `ContextualAction`; `CardContent` provides `ChildContent`; `CardPreview` provides `ChildContent` and `Logo`; `CardFooter` and `CardFloatingAction` provide `ChildContent`.
- `Card` and `ActionCard` / `ActionCardGroup` are different families. Do not mix their parameters.
- There is no direct `Disabled` parameter, loading, error or empty-state API. The inherited HTML `disabled` attribute can be supplied through `AdditionalAttributes` for root action/link states. Compose loading/error/empty states inside `ChildContent`.
- Do not invent a `FocusMode`, roving tabindex, arrow-key navigation, focus trap, selection collection, or global Card token.

## Choose exactly one root interaction model

- **Static/composite**: a `div[role=group]`; root is not in the tab order. Use this when the header/footer or body contains multiple independently operable buttons or links.
- **Whole-card action**: `OnClick` produces `div[role=button][tabindex=0]`. Enter activates on keydown; Space activates on keyup and prevents page scrolling.
- **Selectable card**: `SelectedChanged` opts into `div[role=checkbox]`, `aria-checked` mirrors `Selected`, and Space toggles via the callback.
- **Link**: non-whitespace `Href` renders a native `a[href]` and retains browser navigation semantics. `Href` takes precedence over button/checkbox semantics; selection is not interactive for a link.

Never nest buttons, links, inputs or other interactive descendants inside an active `OnClick`, selectable or `Href` card. Use a static/composite card when child actions are needed. A disabled whole-card action exposes `aria-disabled=true`, has `tabindex=-1`, does not invoke its callback and is not styled active. A disabled link loses its `href`, retains unavailable-link semantics, and leaves sequential focus.

For static cards with a Tooltip, the root is made keyboard reachable so the inherited focus-triggered tooltip is available. If the caller provides a root `tabindex`, it wins; matching is case-insensitive.

The component owns its root `id`, `href`, `disabled`, `role` and generated interaction/ARIA attributes. Do not use `AdditionalAttributes` to replace these semantics.

## Styling, RTL and responsive layout

- Reuse the four current appearances, three sizes and two orientations. No global tokens are added.
- CSS consumes current semantic neutral/brand/radius tokens; active surfaces have hover, pressed and focus-visible feedback.
- Focus-visible is a 2px outline with 2px offset; Dark theme resolves the existing alternate focus role.
- Respect `prefers-reduced-motion`; browser `forced-colors` maps to Canvas/CanvasText/Highlight/GrayText. Browser emulation is not native Windows Contrast Themes evidence.
- Use logical inline/block edges for RTL; never reverse DOM or keyboard order.
- Content has `min-inline-size:0`, `max-inline-size:100%` and wrapping safeguards. Host owns responsive breakpoints.

## Verified local examples and evidence

The actual Bluent.UI.Demo.Pages project contains the showcase; do not copy this unreleased v3 syntax into a released 2.x consumer.

Commands:
```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~CardRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
Set-Location src/Bluent.UI.Scripts; npm run build
Set-Location ../../src/Bluent.UI; npx --yes sass@1.93.2 --silence-deprecation=import,global-builtin,color-functions,legacy-js-api --no-source-map Styles/Components/components.scss Styles/Components/components.css
```

## Verified local examples and evidence

The actual Bluent.UI.Demo.Pages project contains the showcase; do not copy this unreleased v3 syntax into a released 2.x consumer.

Build and test commands:

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~CardRenderSemanticsTests
dotnet test Bluent.sln --configuration Release --no-restore
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
```

Browser matrix (production-published InteractiveServer; each command also runs the isolated server fixture):

```powershell
pwsh -NoProfile -File scripts/quality/run_v3_card.ps1 -Browser Chrome -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_card.ps1 -Browser Chrome -Mode InteractiveServer
pwsh -NoProfile -File scripts/quality/run_v3_card.ps1 -Browser Edge -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_card.ps1 -Browser Edge -Mode InteractiveServer
```

Recorded local checkpoint (2026-12-05): focused HtmlRenderer **10/10**; full Release solution tests **427/427**; full Release solution build **0 warnings / 0 errors**; Bluent.UI, Demo.Pages and Demo.SSR Release builds **0 warnings / 0 errors**; TypeScript/webpack ESM and Global bundles and Sass/CSS bundle completed; docs contract **0 findings**; Skills contract **0 errors**. Real Chrome/Edge × WebAssembly/production InteractiveServer matrix **96/96** (24 per cell), including native callback paths, Chromium Accessibility Tree, Enter/Space, checkbox selection, native links/disabled states, Tab order, focus-visible, 320px overflow, RTL, browser forced-colors and reduced-motion emulation, and clean runtime/network checks. Four JSON reports and twenty PNG captures are retained under `docs/v3/quality/evidence/BLUENT-CARD-*`.

Limits: browser forced-colors/reduced-motion are Chromium emulation, not native Windows Contrast Themes; Chromium AX-tree inspection is not spoken screen-reader acceptance. Captures are diagnostic, not pixel-diff certification. Card owns no localized strings or culture-sensitive formatting; consumer content remains caller-owned. Figma boards are labeled AI REVIEWED · V3 PROPOSAL after delegated technical review of the API, interaction states, keyboard/focus, disabled behavior, responsive and RTL contract. Roboto remains a temporary preview because Segoe UI was unavailable; typography is not approved. Native OS/AT, pixel-diff certification and independent human design sign-off are not claimed. PR #591 implementation/evidence head `5cf8aba12782eef2a280b361a49f1deaf79a227b` passed **56/56** hosted checks; the follow-up documentation-only review-handoff commit requires its own exact-head CI before merge.
## Migration and version routing

The existing direct API and enum values are retained. The root output now reflects the interaction model: static cards emit a group role, whole-card actions emit button semantics, selection emits checkbox semantics, and Href emits a native anchor. Disabled links lose navigation. Consumers relying on exact root-tag snapshots, injecting root navigation/role through `AdditionalAttributes`, or nesting interactive descendants inside a clickable card must review those assumptions. The v3 work is isolated from released 2.x source/assets/packages and targets `bluent-v3` only.

For released Bluent 2.x consumers, use the existing [2.x Card consumer reference and Skill](../bluent/SKILL.md), not this task-branch implementation.


## Integration status update — 2026-12-23

Issue #452 is closed and PR #591 is merged into `bluent-v3` (merge commit `09e1a6aa7b0ed58a96209cf49015d4b810084cbf`). The component remains unreleased until the separate Bluent v3 release decision. Current aggregate migration review M38 confirms no effective CLR parameter, nullability-shape, enum-value or public-member signature change; raw NullableContext metadata encoding differs but `ChildContent` and `Href` remain nullable in both compiled snapshots. The issue-specific 96/96 browser result remains historical task evidence, not a newly executed matrix on the Issue #424 head. Native OS contrast, spoken AT, Segoe UI Persian rendering and pixel-diff remain unverified.
