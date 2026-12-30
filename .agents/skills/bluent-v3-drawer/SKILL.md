# Drawer — Bluent v3 task Skill (#460)

> **Completed · merged into bluent-v3 via PR #608 on 2026-12-07.** Merge commit: 450ab42cae662a43c46230be8d8afa68acafaea1. This Skill documents the merged, still-unreleased v3 Drawer API; it is not the 2.x consumer API or a released v3 NuGet contract. Existing 2.x consumers must follow the existing Bluent consumer Skill and installed package version.

## Sources of truth

1. Canonical v3 Drawer record: docs/v3/components/drawer.md.
2. Drawer design/API contract: docs/v3/design/DRAWER-DESIGN-AND-API-CONTRACT.md.
3. Public API and asset inventory: docs/v3/design/DRAWER-API-ASSET-INVENTORY.md.
4. Issue #460 under Epic #416.
5. Owned Penpot file Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 77; the three editable boards are identified in the design contract.
6. Source: src/Bluent.UI/Components/DrawerComponent/; SCSS: src/Bluent.UI/Styles/Components/_drawer.scss.
7. Showcase: /components/drawers, src/Bluent.UI.Demo.Pages/Pages/Components/Drawers.razor.
8. Focused renderer tests: tests/RegexSampleGeneratorTest/DrawerContainerTests.cs.

## Public contract

- Keep DrawerPosition.Start/End/Top/Bottom and DrawerSize.Small/Medium/Large/Full.
- IDrawerService retains its existing ShowAsync(RenderFragment, config), component/config and title/configurator overloads.
- Drawer exposes ChildContent, Position, Size, OnClose, Breakpoint, IsModal, AccessibleName, AccessibleDescription, CloseButtonLabel, EnableModalKeyboard and InitialFocusTargetId, plus inherited Bluent base/Tooltip members. Methods are Open(), Close(result) and the JS-invokable DismissOnEscape() bridge. DisposeAsync() overrides component cleanup to release the shared keyboard module and DotNetObjectReference; consumers should use Close() or IDrawerService rather than calling DismissOnEscape() directly.
- DrawerContent exposes Title, ChildContent, FooterContent, ContentComponentType, ContentParameters, ShowDismissButton and DismissButtonLabel.
- DrawerConfiguration adds ThemeScope, AccessibleName, AccessibleDescription, CloseButtonLabel, ReturnFocusTargetId, EnableModalKeyboard and InitialFocusTargetId. AccessibleName always labels the Drawer root with aria-label; the visible DrawerContent h2 is not implicitly used as the surface name.
- Use the exact fluent DrawerConfigurator names in the canonical reference. Do not invent parameters, enum members, return types or CSS tokens.

## Non-negotiable behavior

- Keep Overlay and Drawer as sibling elements under DrawerContainer; Overlay is never the focus/keyboard owner.
- Visual Modal and keyboard modality are separate. Do not silently add aria-modal, Escape or focus trapping to unnamed or non-opt-in Drawers.
- Keyboard modality requires a named visual modal and no responsive Breakpoint.
- The shared #418 module owns the top stacked Dialog/Drawer modal, Escape, Tab/Shift+Tab, background inertness and focus restoration. Do not add a second document listener.
- Initial focus must stay inside the named surface. Return focus only to the caller's explicit, still-usable launcher and never behind another higher stacked modal.
- A responsive Drawer becomes in-flow at/above its breakpoint; it does not automatically create an Overlay or focus trap. The consumer must provide a reachable close path below the breakpoint.
- Header/footer remain outside the scrollable body. Footer composition and action order are consumer-owned. The current demo includes a nested Drawer, detached Popover, long content overflow and scoped Dark/RTL mode.
- Keep English and fa-IR dismiss resources in sync; use logical CSS for RTL.
- Keep Full geometry on the correct axis: side = viewport inline size; Top/Bottom = viewport block size.

## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DrawerContainerTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm --prefix src/Bluent.UI run build:scss
node --check src/Bluent.UI/wwwroot/v3/issue-418-dialog-focus.preview.js
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
~~~

A renderer test or build is not a substitute for real browser keyboard, responsive, RTL, Light/Dark, forced-colors, visual or assistive-technology evidence. Record exact browser, render mode, branch head and limitations. Do not claim native OS contrast or spoken AT unless actually tested.

## Branch and release isolation

The implementation branch v3/issue-460-drawer was squash-merged through PR #608 into bluent-v3 as 450ab42cae662a43c46230be8d8afa68acafaea1. Issue #460 is closed as completed; GitHub Project #5 Status is Done. The final reviewed head was fb7c5abc8968f2d16b43477d23b627beeac6e221.

Final acceptance record (2026-12-07): Release solution build 0 warnings / 0 errors; full Release tests 487/487; focused Drawer HtmlRenderer tests 11/11; compiled CLR API contract 18/18; exact-head hosted CI 55/55 checks across 11 workflow runs; real compatibility-browser workflow 30/30 jobs. Chrome Debug WebAssembly confirms modal Tab / Shift+Tab containment and wrapping, Escape close and focus restoration to the exact launcher, plus nested Drawer and detached Popover behavior.

The three editable Page 77 Penpot boards (anatomy/API, positions/sizes/themes, responsive/RTL/accessibility) were inspected and exported; each visibly carries AI REVIEWED · DESIGN ACCEPTED under delegated technical/design review. This is not an independent human designer signature.

Explicit limits: native Windows High Contrast acceptance, spoken NVDA/Narrator/VoiceOver output, pixel-diff certification and an Edge-specific interactive keyboard/focus manual run are not claimed. One earlier browser diagnostic recorded an unidentified network 404 without a surfaced URL; no Blazor/JavaScript runtime exception remained after the callback fix.

The merged v3 implementation remains unreleased. Never merge it into Dev, main, stable/release branches or 2.x; do not publish NuGet packages or deploy from this task.
