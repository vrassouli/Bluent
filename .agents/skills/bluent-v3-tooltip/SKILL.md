# Bluent v3 Tooltip — Issue #456 task Skill

> **Task branch only: `v3/issue-456-tooltip`, targeting `bluent-v3`. Unreleased.** The current 2.x Tooltip reference remains authoritative for released packages. This Skill documents the v3 task implementation and must not be used to imply stable NuGet availability.

## Sources of truth

1. [Canonical Tooltip v3 reference](../../../docs/v3/components/tooltip.md) — source-backed API and behavior.
2. [Tooltip design/API contract](../../../docs/v3/design/TOOLTIP-DESIGN-AND-API-CONTRACT.md) — Fluent 2 mapping, Figma provenance and acceptance limits.
3. [Issue #456](https://github.com/vrassouli/Bluent/issues/456) — scope and acceptance.
4. [Bluent v3 Figma board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=184-27), working page 26:2, Tooltip board 184:27, Light component set 184:14, Dark component set 185:22. Penpot access was unavailable, so the repository-approved Figma fallback was used. Design review is delegated task-level technical review, not independent human signature or pixel-diff/native-AT acceptance.
5. Source: `src/Bluent.UI/Components/BluentUiComponentBase.cs`, `src/Bluent.UI/Components/TooltipComponent/TooltipSurface.razor`, `src/Bluent.UI/Components/TooltipComponent/TooltipContainer.razor`, `src/Bluent.UI/Components/PopoverComponent/PopoverSettings.cs`, and `src/Bluent.UI.Scripts/src/Popover/Popover.ts`.
6. Styles: `src/Bluent.UI/Styles/Components/_tooltip.scss` and generated `components.css`.
7. Showcase: `/components/tooltips`, `src/Bluent.UI.Demo.Pages/Pages/Components/Tooltips.razor`.
8. Focused tests: `tests/RegexSampleGeneratorTest/TooltipSurfaceContractTests.cs`.

## Public contract

Tooltip is an inherited capability, not a standalone `<Tooltip>` component. It inherits five parameters from `BluentUiComponentBase`:

- `Tooltip : string?` (default null)
- `TooltipContent : RenderFragment?` (default null; takes precedence over Tooltip)
- `TooltipPlacement : Placement` (default Top)
- `TooltipAppearance : PopoverAppearance` (default Default)
- `DisplayTooltipArrow : bool` (default false)

Preserve all twelve Placement enum values and the three existing PopoverAppearance values: Default, Brand and Inverted. Do not add a standalone wrapper, public size/width/delay/visibility API, touch long-press, click-to-pin, or interactive descendants. Use Popover for actions, links or other interactive content.

## Runtime rules

- Pointer enter and keyboard focus show the surface.
- Pointer leave schedules a 120ms hand-off dismissal. Entering the Tooltip surface cancels the timer; leaving both trigger and surface hides it.
- Blur hides immediately. Escape dismisses the active Tooltip without restoring focus.
- Visible surface uses `role=tooltip`. Its ID is temporarily appended to the trigger's existing `aria-describedby` token list and is removed on hide, reconfiguration, destruction and disposal while preserving pre-existing IDREF tokens.
- The arrow is decorative and `aria-hidden=true`.
- Registration follows text, content, placement, appearance and arrow parameter changes. Removing the tooltip content unregisters it; disposal destroys the trigger registration.
- Tooltip-specific JS behavior uses the internal serialized `IsTooltip` flag. Ordinary Popovers must retain their normal behavior.
- Keep the existing 6/5 popover anchor offsets.
- The active Bluent theme and shared Popover appearance classes own surface colors. Tooltip uses source tokens, a viewport-constrained 240px max-width, reduced-motion handling and forced-colors Canvas/CanvasText fallback.

## Verification

Run from the repository root:

```powershell
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~TooltipSurfaceContractTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

The focused Tooltip tests cover HtmlRenderer surface semantics, the decorative arrow, JS serialization of the internal flag, and the ordinary Popover default. HtmlRenderer does not prove browser pointer travel, Escape behavior, live parameter replacement, viewport positioning, RTL, forced colors or browser hydration. Record actual Chrome/Edge × WebAssembly/production-published InteractiveServer runtime evidence separately. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver evidence remain separate gates; do not infer them from Chromium AX or browser-emulated media features.

Never merge v3 into stable Dev/main, publish stable packages, release or deploy from this task. PR base is `bluent-v3` only.
