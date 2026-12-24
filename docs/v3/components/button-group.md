# ButtonGroup — v3 implementation record (#451)

> **Integrated into the unreleased v3 line.** Issue #451 is closed; PR [#589](https://github.com/vrassouli/Bluent/pull/589) was squash-merged into `bluent-v3` on 2026-12-05 as `4adc0cccc7c0ece6a6ba47a242230f7dcc715685`. This does not imply a stable NuGet release. The released 2.x component reference remains authoritative for current consumers.

## Identity and maturity

| Field | Value |
|---|---|
| Family / issue | ButtonGroup / [#451](https://github.com/vrassouli/Bluent/issues/451) |
| Task branch / target | `v3/issue-451-buttongroup` → `bluent-v3` |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/ButtonGroupComponent/` |
| Styles | `src/Bluent.UI/Styles/Components/_button-group.scss` |
| Showcase | `/components/button-groups`; existing `/components/buttons` still includes compact group examples |
| Design | Owned Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `2b13faca-63ae-8040-8009-0b5e05b545a2` |
| Design boards | Anatomy/API `2b13faca-63ae-8040-8009-0b5e05e01357`; states/themes `2b13faca-63ae-8040-8009-0b5e0a528584`; keyboard/RTL/acceptance `2b13faca-63ae-8040-8009-0b5e18145d69` |
| Public API maturity | Source-backed task-branch implementation; not released |

The three Penpot boards are editable design artifacts in the owned Bluent v3 Design System file. Following the user's explicit delegation on 2026-12-05, the boards and engineering parity evidence were accepted through delegated AI technical/design review. Their Penpot status is DESIGN APPROVED · AI REVIEW; this is not an independent human signature or screenshot-diff certification.

### Engineering design-parity review (2026-12-04)

All three source-owned Penpot boards were exported and visually inspected against the implementation. The anatomy/API board aligns with the one-parameter `ChildContent` surface, inherited attributes, named `role="group"` root, independently named native child Buttons and the two-target split composition. The states/themes board aligns with child-owned appearance, hover/pressed/focus/disabled state, child size, shared Button theme tokens, visible Subtle/Transparent separators and Danger as an existing Bluent extension. The keyboard/RTL board aligns with native sequential Tab flow, independent split-action focus and menu dismissal/restoration, logical corner/seam mirroring without DOM reversal, and host-owned narrow-width overflow.

The 320px adaptation is intentionally confined to the Showcase host: labelled, keyboard-focusable horizontal scroll regions contain wider examples, and the page root clips only horizontal overflow. No group-level wrapping, roving focus or new component API was added. This matches the board's explicit statement that the host layout owns wrapping/overflow. This parity review was accepted as the task-level design decision under the user's explicit delegation on 2026-12-05. All three Penpot boards now display `DESIGN APPROVED · AI REVIEW`. This is delegated AI acceptance, not an independent human signature or visual-diff baseline.

## Source and public API

`ButtonGroup` inherits `BluentUiComponentBase`. Its only direct public parameter remains:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Related child controls, normally a sequence of `Button` components, rendered in order |

The inherited base surface remains available: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`. The group adds no group-level event or bindable state. `AdditionalAttributes` are applied to the root and can provide `aria-label`, `aria-labelledby`, `data-*` or an intentional role override.

The root now exposes `role="group"` by default. When the collection needs an accessible name, consumers should supply `aria-label` or `aria-labelledby`. Each child control remains responsible for its own accessible name and action semantics.

## Composition and behavior

- The wrapper is a visual/semantic grouping container. It does not implement `Toolbar`, `RadioGroup` or toggle-selection behavior.
- Child controls retain native button semantics and their original DOM order. Tab visits each enabled child in order; Enter/Space activate the focused child. ButtonGroup does not intercept arrow keys or add roving `tabindex`.
- `Appearance`, `Size`, `Shape`, `Toggled`, `Disabled`, links, callbacks and menu behavior remain owned by the child `Button`.
- The supported Bluent split-button composition remains two distinct focus targets: the primary action and the menu trigger. The existing Button/Popover lifecycle owns menu semantics, Escape, dismissal and focus restoration.
- The Popover trigger is rendered directly within its parent, so a split ButtonGroup still consists of direct Button children. Styling intentionally targets direct `.bui-button` children only; nested buttons in arbitrary child content are not restyled.
- A one-button group does not flatten its child's corners. Multiple children retain their outside shape; only interior adjoining corners are squared and the shared border seam is collapsed.

Use a Toolbar pattern when arrow-key navigation and one tab stop are required. Use RadioGroup when the interaction represents a single choice. A set of independently toggled Buttons remains independently toggled; ButtonGroup does not synthesize a selection model.

## Styling and themes

The group uses `inline-flex` and logical CSS properties. The first/last child keeps the outer corners and loses only the adjoining corners; middle buttons lose all corners. The border seam uses `border-inline-start-color`, and Subtle/Transparent children keep their visible separator. The layout mirrors in RTL without reversing the DOM or keyboard order.

Child Buttons remain the source of appearance, size, shape, disabled and focus styling. Dark mode, theme scope and forced-colors behavior inherit from the shared Button styles; ButtonGroup introduces no new global token family or JavaScript interop. The Button focus-visible ring stays owned by the child Button and is inset for adjacent group composition.

## Fluent 2 mapping

The group is a Bluent composition utility, not a one-to-one wrapper around a standalone Fluent 2 ButtonGroup primitive. Fluent-aligned concepts apply to its child Buttons (including primary/secondary action and menu-trigger behavior); grouping itself is the Bluent-specific joining of related actions. Danger remains a Bluent-specific child Button appearance. Do not claim upstream pixel or API identity.

## Demo, tests and verification

- Dedicated interactive showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/ButtonGroups.razor` (`/components/button-groups`).
- Renderer semantics: `tests/RegexSampleGeneratorTest/ButtonGroupRenderSemanticsTests.cs`.
- Local renderer tests: `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ButtonGroupRenderSemanticsTests`.
- Sass: `npx --yes sass@1.93.2 --silence-deprecation=import,global-builtin,color-functions,legacy-js-api --no-source-map src/Bluent.UI/Styles/Components/components.scss src/Bluent.UI/Styles/Components/components.css`.
- Library: `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror`.
- Showcase: `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror`.

Current observed local evidence (2026-12-04): focused HtmlRenderer **3/3**; source/API contract checker **PASS**; contract regression tests **12/12**; Bluent.UI and Demo.Pages Release builds **0 warnings / 0 errors**; pinned Sass compilation and the CSS bundler completed. The real-browser matrix passed **96/96 assertions** across Chrome/Edge × WebAssembly/production-published InteractiveServer (**24/24 per cell**). Each of the four cells stores one machine-readable JSON report and four PNG QA captures (16 PNG captures total) under `docs/v3/quality/evidence/BLUENT-BUTTONGROUP-*-2026-12-04/`. The probe checks the computed accessibility-tree group role/name, real pointer actions, native Tab order and child focus-visible ring, independent toggle states, disabled-child Tab skipping, split Button/Popover opening, Escape dismissal and focus restoration, appearance variants, RTL DOM/corner/seam behavior, 320px page containment with keyboard-scrollable labelled regions, browser-emulated forced-colors focus and absence of runtime/console errors. The PNGs are diagnostic QA captures, not a reviewed screenshot-diff baseline. Browser forced-colors emulation is not native Windows High Contrast acceptance; no spoken screen-reader or native AT acceptance is claimed. The delegated design decision is recorded in Penpot. Exact-head hosted CI completed **56/56 PR checks**, with Compatibility Browsers **32/32 jobs**. These evidence limits are documented, not represented as completed native-OS/AT or pixel-diff testing.

## Migration and compatibility

No direct public parameter, event, enum or binding signature is added or removed. The additive `role="group"` changes the root's accessibility-tree semantics; consumers that explicitly assigned a different root role may override it through unmatched attributes. The internal grouping CSS now targets direct child Buttons and uses logical corner/seam properties. Released 2.x sources, assets, NuGet packages and deployments are unchanged.

See the [ButtonGroup design/API contract](../design/BUTTONGROUP-DESIGN-AND-API-CONTRACT.md), [migration impact M37](../design/MIGRATION-IMPACT-LEDGER.md) and [task Skill](../../../.agents/skills/bluent-v3-buttongroup/SKILL.md).