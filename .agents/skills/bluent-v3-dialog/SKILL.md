# Dialog — Bluent v3 task Skill (#459)

> **Unreleased development contract.** Use this Skill only while working on `v3/issue-459-dialog` targeting `bluent-v3`. The released 2.x reference and legacy consumer Skill remain authoritative for installed 2.x packages. This is not a released v3 API.

## Source of truth

1. [Canonical v3 Dialog record](../../../docs/v3/components/dialog.md).
2. [Dialog design/API contract](../../../docs/v3/design/DIALOG-DESIGN-AND-API-CONTRACT.md).
3. [API/asset inventory](../../../docs/v3/design/DIALOG-API-ASSET-INVENTORY.md).
4. Issue [#459](https://github.com/vrassouli/Bluent/issues/459).
5. Owned Penpot file **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; editable page 79 `0a018e3b-8cb1-80f0-8009-0e3de20573c1`; anatomy, size/stack and responsive/accessibility boards `0a018e3b-8cb1-80f0-8009-0e3e4524c39c`, `0a018e3b-8cb1-80f0-8009-0e3e47a4d023`, `0a018e3b-8cb1-80f0-8009-0e3e4cbe7745`. The page and all three boards carry `AI REVIEWED · DESIGN ACCEPTED` following the maintainer-delegated design review. This is not an independent human designer signature or pixel-diff certification. Technical parity reconciled Small 300px, Medium 600px, Large 900px and FullWidth viewport-fit with 16px safe insets. Native Windows High Contrast Black is verified; six keyboard transitions passed using DevTools-delivered events, not physical hardware. Narrator Speech Recap is partial; NVDA/VoiceOver and full spoken-reading acceptance remain unverified.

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

Then run the dedicated probe against both hosts, retaining JSON/screenshots under `docs/v3/quality/evidence/issue-459/`. On 2026-12-06 the current local checkpoint is Chrome 158: **31/31 on WebAssembly** and **31/31 on production-published InteractiveServer**. Both use the same shared `Dialogs` showcase; the Server route is `/compatibility/dialogs-server`. Four additional assertions verify the exact Small/Medium/Large/FullWidth surface widths after entrance animation completion: 300/600/900px plus FullWidth = layout client width − 32px (1248px at 1280px available width; 1233px when a 15px classic scrollbar reduces the client width). FullWidth keeps 16px safe insets independent of platform scrollbar policy. Other assertions cover legacy/modeless semantics, sibling Overlay, 390×480 body-only scrolling, nested animation isolation, named-modal ARIA/Chromium AX, initial focus, Tab/Shift+Tab, Escape, launcher focus restoration, reduced motion, RTL inheritance/viewport geometry, actual Light/Dark theme tokens, Forced Colors system surface/visible border and 4.5:1 text contrast (21:1 observed), and zero uncaught runtime errors. See the [complete reports and captures](../../../docs/v3/quality/evidence/issue-459/README.md). The persistent `.github/workflows/v3-compatibility-browsers.yml` now has a dedicated four-cell Chrome/Edge × InteractiveServer/WebAssembly Dialog runtime matrix; check the exact new PR head before treating hosted CI as passed. Exact-head hosted CI on implementation/evidence commit `920955888852187f50d7bbf79ccd0098f02a190e` passed 13/13 workflows, 30/30 compatibility jobs and all four Dialog cells at 31/31. A subsequent evidence-only update is recorded on `7e8203530ea44d2832b831220ad6a0de2e42cbb9`; after synchronizing with Menu #461, run a new exact-head CI before merge. The Penpot page and boards carry `AI REVIEWED · DESIGN ACCEPTED` under the maintainer-delegated design review; this is not an independent human signature or pixel-diff certification. Native Windows High Contrast Black is verified in Edge (16.29:1); six named-modal keyboard transitions passed via DevTools events, not physical hardware. Narrator Speech Recap partially confirmed the dialog title/role, close-button name/role and initial field label/value; the description and continuous reading sequence were not observed. NVDA/VoiceOver and physical keyboard hardware remain unverified. Never infer spoken AT acceptance from an AX tree or DOM inspection; record unavailable gates plainly.


### Dedicated browser runtime matrix

- Shared route: `/components/dialogs` for WebAssembly.
- Production-published InteractiveServer route: `/compatibility/dialogs-server`, rendering the exact shared showcase and `<Containers />` portal.
- Optional probe variables: `BLUENT_DIALOG_ROUTE`, `BLUENT_DIALOG_RENDER_MODE`, `BLUENT_DIALOG_BROWSER`, `BLUENT_DIALOG_EVIDENCE_KEY`, and `BLUENT_DIALOG_SOURCE_SHA`; `CHROME_PATH` selects Chrome or Edge.
- CI: `.github/workflows/v3-compatibility-browsers.yml`, job `dialog-runtime`, four cells (Chrome/Edge × InteractiveServer/WebAssembly). Each cell uploads its JSON and seven PNG captures. The 31-assertion version requires an exact-head hosted run; the earlier 25-assertion version passed 4/4.
