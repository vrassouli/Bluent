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

## Final verification and acceptance checkpoint — 2026-12-06

- Implementation/evidence head `029d4fdc6524972a1c929f9c4e2c22036620078d` passed **49/49 hosted checks**, with zero failures and zero pending checks. Coverage includes Release/five-package validation, Chrome/Edge Server and WebAssembly, Firefox, WebKit, docs, Skills, source/consumer compile, evidence policy, token contract, Component Lab and package boundary. A subsequent documentation/handoff synchronization is on the same task branch; verify the latest exact-head CI on PR #602 before merging.
- Local Chrome/WASM demo probe: **21/21**; focused Overlay renderer tests **3/3**; source contract **6/6**; Docs contract **0 findings**; Skills contract **7 files / 0 errors**; Markdown links **317 files checked**.
- Figma board `210:155` / component set `209:170` includes Light/Dark × Standard/Reduced variants, Dialog owner compositions, exact API/ownership list, and editable 320/768/1440, RTL and forced-colors specimens. The five additional specimens are schematic, not pixel-scaled runtime captures.
- Typography decision: Product runtime retains the Fluent `--fontFamilyBase` Segoe UI-first stack. Figma uses Roboto Regular/SemiBold on all Overlay text layers only as an editor-preview fallback because Segoe UI is unavailable in this file's font catalog. This does not change runtime typography; the delegated design decision treats product source as authoritative, with no separate human sign-off gate. Pixel-diff certification is not claimed.
- Native Windows High Contrast Black / Edge / NVDA evidence is retained; the transcript is from an earlier MessageBox trigger and only supports the Dialog name/description announcement. The current final-launcher Escape/focus-return behavior is established by the current browser probe, not that transcript. Drawer semantics/focus/Escape remain tracked in #460.
- PR #602 is open and unmerged, targeting `bluent-v3`; Issue #458 is Open and Project #5 remains Review. The design decision is delegated and recorded; only maintainer acceptance/merge remains before Done. Do not mark Done or merge before the PR is accepted.

## Branch/release isolation

Only the task branch `v3/issue-458-overlay` may be changed. PR targets `bluent-v3`, never `Dev`, `main`, stable/release branches or 2.x. Do not publish NuGet packages or deploy. Do not move Project #5 to Done until all issue acceptance criteria are satisfied and the PR is accepted/merged into `bluent-v3`.
