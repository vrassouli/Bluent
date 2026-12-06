# Dialog — Bluent v3 task Skill (#459)

> **Unreleased development contract.** Use this Skill only while working on `v3/issue-459-dialog` targeting `bluent-v3`. The released 2.x reference and legacy consumer Skill remain authoritative for installed 2.x packages. This is not a released v3 API.

## Source of truth

1. [Canonical v3 Dialog record](../../../docs/v3/components/dialog.md).
2. [Dialog design/API contract](../../../docs/v3/design/DIALOG-DESIGN-AND-API-CONTRACT.md).
3. [API/asset inventory](../../../docs/v3/design/DIALOG-API-ASSET-INVENTORY.md).
4. Issue [#459](https://github.com/vrassouli/Bluent/issues/459).
5. Owned Penpot file **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; editable page 79 `0a018e3b-8cb1-80f0-8009-0e3de20573c1`; anatomy, size/stack and responsive/accessibility boards `0a018e3b-8cb1-80f0-8009-0e3e4524c39c`, `0a018e3b-8cb1-80f0-8009-0e3e47a4d023`, `0a018e3b-8cb1-80f0-8009-0e3e4cbe7745`. Boards are DRAFT until source/browser parity and task-level review have been recorded.

## Non-negotiable boundaries

- Keep 2.x docs/source/packages intact; do not merge to `Dev`, `main`, stable branches or publish a NuGet package.
- Create task work only from `bluent-v3`, target PRs to `bluent-v3`, and follow the real Project #5 status sequence.
- Preserve all current `IDialogService` overloads, enum values, configurator spelling and `DialogAction` contract. Do not invent parameters/events or change `formToSumbit`.
- Keep Overlay sibling ownership in `DialogContainer`; do not combine scrim DOM into the Dialog surface.
- Distinguish visual `Modal` composition from experimental #418 keyboard modality. Do not silently add ARIA, Escape or focus trapping to unnamed legacy dialogs.
- MessageBox currently renders `MarkupString`; do not pass untrusted content as HTML.
- A callback `DialogAction` does not close automatically. Caller must call `Dialog.Close(result)` explicitly.

## Expected technical contract

- Dialog sizes remain Small 300px, Medium 600px, Large 900px and FullWidth viewport-clamped.
- Header and footer remain available while body scrolls. Actions can wrap; narrow viewport retains safe gutters.
- Reduced-motion honors `prefers-reduced-motion`; lifecycle completion is one-shot despite multiple root animationend notifications.
- Stop nested content animation-end events at the inner boundary so child animations cannot complete a parent Dialog.
- Nested focus restoration cannot move focus behind another visible dialog; final close may restore to an explicit launcher.
- Theme, RTL and high-contrast behavior should be host-token/logical-direction driven. Browser emulation is not native OS or spoken AT evidence.

## Verification

The SCSS source is not compiled by `dotnet build`/`dotnet publish`. Regenerate the tracked component stylesheet before building browser output:

```powershell
npm --prefix src/Bluent.UI ci --no-audit --no-fund
npm --prefix src/Bluent.UI run build:scss
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DialogContainerTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror
```

Then publish or build the current Demo host and run the dedicated browser probe against that output, retaining JSON/screenshots under `docs/v3/quality/evidence/issue-459/`. The current local checkpoint is Chrome × WebAssembly, 17/17 assertions (legacy/non-modal semantics, sibling Overlay, constrained 390×480 layout/body-only scrolling, nested animation isolation, named-modal AX tree, initial focus, Tab/Shift+Tab, Escape, launcher focus restoration, reduced motion and zero uncaught runtime errors). This is a local browser-emulation result only: Edge, InteractiveServer, native OS contrast and spoken assistive technology remain separate gates. The Penpot page/boards are still DRAFT and have not received designer parity signoff. Run the repository v3 docs, Skills, link and exact-head hosted CI gates before moving to Review. Never describe source review, a build or DOM inspection as spoken assistive-technology/native OS acceptance. Record every unavailable gate plainly.