# Dialog — Bluent v3 task Skill (#459)

> **Completed and squash-merged into bluent-v3 via PR #604 on 2026-12-07** (merge commit 832278366c06a4220aa40ce784ace1bd71d48d2a). Issue #459 is Closed and Project #5 is Done. This remains an unreleased v3 API, not a released NuGet package. The existing 2.x consumer reference and Skill remain authoritative for released packages.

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

## Verification and completion

The SCSS source is not compiled by dotnet build/dotnet publish. Regenerate the tracked component stylesheet before building browser output:

npm --prefix src/Bluent.UI ci --no-audit --no-fund
npm --prefix src/Bluent.UI run build:scss
dotnet test Bluent.sln --configuration Release
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror

Dev01 validation on the synchronized pre-merge branch: Release solution tests **476/476**; full solution and Bluent.UI/Demo.Pages/Demo Release builds **0 warnings / 0 errors**; docs contract **0 findings**; Skills contract **7 files / 0 errors**; Markdown links **327 files**; public inventory **66/66** families with no drift; TypeScript ESM/global bundles successful; focused Popover/interaction contracts **26 + 36 + 5 passed**. Sass compilation succeeded with upstream deprecation warnings only.

The exact tested PR head 90116ff5b10c5d143cb0efee47b24df1413332ba passed **13/13 GitHub Actions workflows and 36/36 actual compatibility jobs**, with zero failures. The four Dialog cells (Chrome/Edge × WebAssembly/production-published InteractiveServer) passed **31/31 assertions each** and retained JSON plus seven PNG captures per cell. Dev01 did not have local Chrome/Edge executables, so no additional local browser probe is claimed.

Native Windows High Contrast Black was verified on Windows 11 Pro / Edge 158 (16.29:1; named modal visible in the Accessibility Tree). Six named-modal keyboard transitions passed with DevTools-injected events, not physical hardware. Narrator Speech Recap partially confirmed the dialog title/role, close-button name/role and initial field label/value; the description and continuous reading were not observed. Physical keyboard hardware, NVDA and VoiceOver remain unverified. These results are not a full screen-reader or WCAG certification.

The page 79 Penpot design and three boards carry AI REVIEWED / DESIGN ACCEPTED following maintainer-delegated design review. This is not an independent human designer signature or pixel-diff certification.

PR #604 was squash-merged into bluent-v3 as 832278366c06a4220aa40ce784ace1bd71d48d2a on 2026-12-07. Issue #459 is Closed/Completed and Project #5 Status is Done. The local and remote task branches were deleted after merge. Epic #416 remains open with its Dialog checklist checked; #421 remains open for its separate project-wide exhaustive demo/coverage ledger. This task does not authorize merge to Dev/main, package publication, release or deployment.

### Dedicated browser runtime matrix

- Shared route: /components/dialogs for WebAssembly.
- Production-published InteractiveServer route: /compatibility/dialogs-server, rendering the exact shared showcase and Containers portal.
- Optional probe variables: BLUENT_DIALOG_ROUTE, BLUENT_DIALOG_RENDER_MODE, BLUENT_DIALOG_BROWSER, BLUENT_DIALOG_EVIDENCE_KEY and BLUENT_DIALOG_SOURCE_SHA; CHROME_PATH selects Chrome or Edge.
- CI: .github/workflows/v3-compatibility-browsers.yml, job dialog-runtime, four cells (Chrome/Edge × InteractiveServer/WebAssembly). The tested PR head above passed all four cells at 31/31; each cell uploads its JSON and seven PNG captures.


## Issue #657 — configurable overlay click dismissal

- Task branch: `v3/issue-657-dialog-overlay-dismissal` → `bluent-v3`; issue #657.
- Design: Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 79 `0a018e3b-8cb1-80f0-8009-0e3de20573c1`, issue board `7a328fe9-730b-808a-8009-202bc71c4029`.
- API: `DialogConfiguration.CloseOnOverlayClick` defaults to `true`; `DialogConfigurator.SetCloseOnOverlayClick(false)` opts out per service-created dialog; Custom hosts that render their own Overlay must honor the configuration value themselves.
- Keep Overlay sibling ownership in `DialogContainer`. Its handler must use the captured context and only close that context when `Modal && CloseOnOverlayClick`; do not move backdrop DOM into Dialog or introduce global/JS dismissal state.
- `false` disables only pointer dismissal from that overlay. It must not disable explicit Close/`Dialog.Close`, alter surface pointer events, or couple to the independent #418 Escape option. Non-modal dialogs have no overlay.
- Test default, direct config opt-out, fluent opt-out, modeless no-overlay, and multiple stacked contexts so only the clicked configured instance enters its close transition. Validate the real pointer hit target in Chrome/Edge for WebAssembly and production-published InteractiveServer.
