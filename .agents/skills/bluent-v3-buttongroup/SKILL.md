# Bluent v3 ButtonGroup — #451 task handoff

> Development-only and unreleased. Use this Skill for the isolated branch `v3/issue-451-buttongroup` targeting `bluent-v3`. The existing 2.x ButtonGroup reference remains authoritative for released packages.

## Sources of truth

1. [Canonical v3 implementation record](../../../docs/v3/components/button-group.md).
2. [Design/API contract](../../../docs/v3/design/BUTTONGROUP-DESIGN-AND-API-CONTRACT.md).
3. [Issue #451](https://github.com/vrassouli/Bluent/issues/451) and the task PR targeting `bluent-v3` only.
4. Owned Penpot file **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `2b13faca-63ae-8040-8009-0b5e05b545a2`; boards `2b13faca-63ae-8040-8009-0b5e05e01357`, `2b13faca-63ae-8040-8009-0b5e0a528584`, `2b13faca-63ae-8040-8009-0b5e18145d69`.
5. Source: `src/Bluent.UI/Components/ButtonGroupComponent/`; styles: `src/Bluent.UI/Styles/Components/_button-group.scss`.
6. Showcase: `/components/button-groups`, `src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor`.
7. Focused tests: `tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs`.

Engineering parity review (2026-12-04): all three editable boards were exported and visually inspected. Their anatomy/API, child-owned states/themes, native sequential focus, split-action targets and logical RTL direction match the implementation record. Narrow-width containment is implemented only in the demo host, as the keyboard/RTL board assigns overflow/wrapping to the host. This is engineering review, not owner sign-off; all three boards remain DESIGN DRAFT.

## Contract rules

- Preserve the only direct parameter `ChildContent : RenderFragment?` and inherited `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip parameters. Do not add group-level appearance, size, shape, orientation, gap, disabled, selection, callback or bind parameters without a new maintainer decision.
- Default root semantics are `role="group"`; consumers provide `aria-label` or `aria-labelledby` when a group name is needed. Unmatched attributes must continue to flow to the root.
- Render child content in order. Native child Buttons own their accessible names, click/toggle state, disabled semantics and focus. Do not add roving tabindex, arrow-key handling or group-owned selection.
- Keep split Button composition intact: two direct child Buttons (primary action plus Popover trigger); Button/Popover own menu keyboard, dismissal and focus restoration.
- CSS targets direct `.bui-button` children only, preserves outer child corners and single-child shape, removes interior corners and collapses the logical shared seam. Subtle/Transparent variants retain a visible seam. RTL mirrors the visual edges but never reverses DOM order.
- No ButtonGroup JS interop and no new global tokens; #418 owns global token policy. The component is a Bluent-specific composition, not a claimed standalone Fluent 2 ButtonGroup primitive.

## Verification

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~ButtonGroupRenderSemanticsTests
npx --yes sass@1.93.2 --silence-deprecation=import,global-builtin,color-functions,legacy-js-api --no-source-map src/Bluent.UI/Styles/Components/components.scss src/Bluent.UI/Styles/Components/components.css
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
~~~

Current local evidence (2026-12-04): focused renderer tests 3/3; ButtonGroup source/API contract PASS; Python contract regression 12/12; Bluent.UI and Demo.Pages Release builds 0 warnings/errors; pinned Sass and CSS bundler pass. Real Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix: 96/96 assertions (24/24 in each of four cells). Four evidence folders each contain one JSON and four PNG QA captures; see `docs/v3/quality/evidence/BLUENT-BUTTONGROUP-{Chrome,Edge}-{WebAssembly,InteractiveServer}-2026-12-04/`. The probe exercises actual browser DOM/accessibility tree, pointer callbacks, Tab/focus-visible, toggle independence, disabled children, split menu open/Escape/focus restoration, appearance, RTL corner/seam/DOM order, 320px page containment, browser-emulated forced-colors and runtime/console errors. Captured PNGs are not a reviewed visual-diff baseline; forced-colors emulation is not native Windows High Contrast and no spoken screen-reader/native AT acceptance is claimed. The three issue-specific Penpot boards remain DESIGN DRAFT; independent design sign-off/parity review and exact-head hosted CI are outstanding.