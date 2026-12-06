# Bluent v3 Overlay — #458 task Skill

> **Unreleased, isolated v3 task.** This Skill applies only to `v3/issue-458-overlay`, targeting `bluent-v3`. It is not a stable/released Overlay contract. Existing 2.x consumers must use the current 2.x component reference and installed package.

## Sources of truth

1. [Canonical v3 Overlay record](../../../docs/v3/components/overlay.md).
2. [Design/API contract](../../../docs/v3/design/OVERLAY-DESIGN-AND-API-CONTRACT.md).
3. [API/asset inventory](../../../docs/v3/design/OVERLAY-API-ASSET-INVENTORY.md).
4. [Issue #458](https://github.com/vrassouli/Bluent/issues/458) and [Project #5](https://github.com/users/vrassouli/projects/5).
5. [Editable Figma board](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=210-155), board `210:155`, component set `209:170`.

## API guardrails

- Direct parameters are only `ChildContent` and `OnClick`.
- Inherited common members: computed `Id`, `Class`, `Style`, `AdditionalAttributes`.
- Inherited Tooltip members: `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`; Tooltip service lifecycle is owned by `BluentUiComponentBase`.
- Root is a generic `div.bui-overlay`. Do not add a role, aria-modal, accessible name, tabindex, Escape listener, focus trap or keyboard model to this scrim.
- `OnClick` is attached to the root `div`. Descendant clicks bubble to it. Consumers with nested content that should not dismiss the surface must use `@onclick:stopPropagation="true"` on the child surface.
- DialogContainer and DrawerContainer render Overlay and their content as siblings. The current Dialog supports opt-in accessible naming, keyboard/Escape behavior and focus return through DialogConfiguration. The current Drawer does not yet expose equivalent semantics/focus/Escape behavior; track that separate component gap in #460. Do not claim Drawer accessibility based on sibling composition.
- No new token: use `--colorBackgroundOverlay` from the Light/Dark brand palettes.

## Styling invariants

Keep `position: fixed`, `inset: 0px`, `z-index: var(--zIndexOverlay)`, `fade-in`, `--durationGentle`, `--curveEasyEase`, and the reduced-motion rule setting animation duration and delay to `0s`. Do not add arbitrary opacity values or new responsive geometry. Light remains 40% black; Dark is 50% black from the existing token.

## Demo and verification

- Showcase route: `/components/overlays`.
- Focused renderer tests: `OverlayRenderSemanticsTests`.
- Source/CSS/demo guard: `python scripts/quality/test_v3_overlay_contract.py`.
- Sass: `npm run build:scss --prefix src/Bluent.UI`.
- Library build: `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror`.
- Demo build: `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror`.
- Focused tests: `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~OverlayRenderSemanticsTests`.

Keep source, authored Sass, compiled `components.css`, and shipped `bluent.ui.components.min.css` synchronized. A source-only check is not a live-browser click test. Distinguish renderer/build, browser, visual parity, native OS contrast and spoken AT evidence.

## Branch/release isolation

Only the task branch `v3/issue-458-overlay` may be changed. PR targets `bluent-v3`, never `Dev`, `main`, stable/release branches or 2.x. Do not publish NuGet packages or deploy. Do not move Project #5 to Done until all issue acceptance criteria are satisfied and the PR is accepted/merged into `bluent-v3`.
