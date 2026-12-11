# Accordion public API and asset inventory (#469)

> Source-audited snapshot for Bluent v3 task branch `v3/issue-469-accordion` (unreleased).

## Source ownership

| Asset | Path | Ownership |
|---|---|---|
| Root Razor | `src/Bluent.UI/Components/AccordionComponent/Accordion.razor` | `Accordion` root and cascading parent |
| Root C# | `src/Bluent.UI/Components/AccordionComponent/Accordion.razor.cs` | Child registry, single/multiple expansion policy |
| Panel Razor | `src/Bluent.UI/Components/AccordionComponent/AccordionPanel.razor` | Heading, native disclosure, separate action, controlled panel shell |
| Panel C# | `src/Bluent.UI/Components/AccordionComponent/AccordionPanel.razor.cs` | State, callbacks, public methods, stable IDs |
| Enum | `src/Bluent.UI/Components/AccordionComponent/AccordionHeaderAction.cs` | Existing Expand / Toggle policy |
| Styles | `src/Bluent.UI/Styles/Components/_accordion.scss` | Component visuals, themes, RTL, focus, reduced motion |
| Sass entry | `src/Bluent.UI/Styles/Components/components.scss` | Imports `_accordion.scss` |
| Generated styles | `src/Bluent.UI/Styles/Components/components.css`; `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Build artifacts generated from Sass |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Accordions.razor` | Route `/components/accordions` |
| Renderer tests | `tests/RegexSampleGeneratorTest/AccordionRenderSemanticsTests.cs` | Focused HtmlRenderer/API contract |
| Consumer reference | `docs/v3/components/accordion.md` | v3 reference, not 2.x |
| Design contract | `docs/v3/design/ACCORDION-DESIGN-AND-API-CONTRACT.md` | Task design/API decisions |
| Migration record | `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M58 | 2.x → v3 impact |
| API change review | `docs/v3/design/ACCORDION-API-MIGRATION-REVIEW.md` | Exact reviewed compiled-CLR delta for HeadingLevel |
| Figma design | [Working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc) | Editable fallback design proposal |

## Direct public parameters

### Accordion

| Member | CLR type | Default |
|---|---|---|
| ChildContent | `RenderFragment?` | null |
| HeaderAction | `AccordionHeaderAction` | `Expand` |
| Multiple | `bool` | false |

### AccordionPanel

| Member | CLR type | Default / required |
|---|---|---|
| ChildContent | `RenderFragment?` | null |
| HeaderAction | `RenderFragment?` | null |
| Header | `string` | Required |
| HeaderIcon | `IconDefinition?` | null |
| PanelClasses | `string?` | null |
| DeferredLoading | `bool` | false |
| Expanded | `bool` | false |
| ExpandedClasses | `string?` | null |
| CollapsedClasses | `string?` | null |
| ExpandedHeaderClasses | `string?` | null |
| CollapsedHeaderClasses | `string?` | null |
| ExpandedChanged | `EventCallback<bool>` | default callback |
| HeadingLevel | `int` | 3; additive in #469, clamped to 1–6 |

### Public methods and enum

- `AccordionPanel.Expand()`
- `AccordionPanel.Collapse()`
- `AccordionPanel.Toggle()`
- `AccordionHeaderAction.Expand` — only open a collapsed panel; open panel reports aria-disabled.
- `AccordionHeaderAction.Toggle` — open/close toggle.

No root-level public methods, group callback, keyboard API, Size/Density, Disabled, Loading, Error, Orientation, or new global token is introduced.

## Inherited public surface

Both classes inherit from `BluentUiComponentBase`, which derives from `BluentComponentBase`.

| Member | Source | Type / behavior |
|---|---|---|
| AdditionalAttributes | BluentComponentBase | `Dictionary<string, object>?`, captures unmatched attributes |
| Class | BluentComponentBase | `string?` |
| Style | BluentComponentBase | `string?` |
| Id | BluentComponentBase | Computed ID; caller's unmatched `id` wins |
| Tooltip | BluentUiComponentBase | `string?` |
| TooltipContent | BluentUiComponentBase | `RenderFragment?` |
| TooltipPlacement | BluentUiComponentBase | `Placement`, default Top |
| TooltipAppearance | BluentUiComponentBase | `PopoverAppearance`, default Default |
| DisplayTooltipArrow | BluentUiComponentBase | `bool`, default false |
| SetStateHasChanged | BluentComponentBase | Public method forwarding to StateHasChanged |
| DisposeAsync | BluentUiComponentBase | Public `ValueTask`; unregisters owned tooltip service state |

The panel root ID is the stable base for `{Id}-header` and `{Id}-panel`. A caller-provided root `id` is read from unmatched attributes before those dependent IDs are calculated.

## Markup and semantics emitted

- Root: `.bui-accordion`.
- Item: `.accordion-panel`, plus `.expanded` when expanded.
- Header row: `.header`.
- Heading wrapper: `.header-heading[role=heading][aria-level]`.
- Disclosure: `.header-button[type=button][aria-expanded][aria-controls]`, conditionally `aria-disabled=true`.
- Decorative children: `.expander` and optional `.icon`, both hidden from assistive technology.
- Visible accessible title: `.title`.
- Optional action slot: sibling `.action` region, outside the disclosure button.
- Panel shell: `.panel[aria-labelledby]`, stable ID, `hidden` while collapsed.
- Panel gets `role=region` in single-open mode; role omitted when `Multiple=true`.

## External assets and runtime

- Icons: existing `FluentIcons.ChevronRight`; optional consumer `IconDefinition` via shared icon renderer. No new icon/font asset.
- Themes/spacing/typography/focus: existing #418 semantic CSS variables; no task-local CSS token is shipped.
- JS module: none added. Disclosure input and keyboard activation are native browser button behavior.
- Sass entry already imported `_accordion.scss`; build updates the compiled `components.css` and package minified CSS.

## Compatibility and change surface

- Existing direct parameters and methods are retained.
- `HeadingLevel` is the only additive public parameter in this task.
- Rendered DOM changes materially from clickable generic header to heading + native button + sibling action + stable panel.
- Consumers targeting private legacy header descendant selectors may need to update.
- 2.x code, documentation, assets and packages are not modified; this v3 implementation is unreleased.

## Compiled public API snapshot

The canonical Release CLR snapshot contains 140 component types, **826 declared component properties**, 201 methods, 139 constructors, 13 events and eight shared-base contracts / 23 shared-base properties. #469 adds only `AccordionPanel.HeadingLevel` (Int32, ParameterAttribute); the [task-scoped compiled API migration review](ACCORDION-API-MIGRATION-REVIEW.md) documents the candidate comparison. The exact compiled-contract regression suite passes 20/20.

## Current evidence (2026-12-11)

| Check | Result | Evidence boundary |
|---|---|---|
| Focused HtmlRenderer contract | 13/13 pass | Server-rendered structure and source API only |
| Full Bluent.sln Release build | Pass, 0 warnings / 0 errors | Warnings treated as errors |
| Full Bluent.sln test suite | 557 passed, 0 failed, 0 skipped | Full Release suite |
| Demo WASM Debug build | Pass, 0 warnings / 0 errors | Required for local Debug WebAssembly matrix |
| Demo SSR Release build | Pass, 0 warnings / 0 errors | Required for Production-published InteractiveServer matrix |
| Sass compilation | Pass | Existing upstream/legacy deprecation warnings remain |
| Real browser matrix | 88/88 pass | Chrome/Edge × Debug WASM / Production-published InteractiveServer; four JSON reports + eight viewport PNGs in the issue evidence/browser folder |
| Debug WebAssembly | 42/42 pass across Chrome and Edge | 21 assertions per browser run |
| Production InteractiveServer | 46/46 pass across Chrome and Edge | Live SignalR WebSocket 101 in both browser runs |
| Native Windows Contrast Themes | Pending | Browser forced-colors emulation is not native OS evidence |
| Spoken Narrator / NVDA / VoiceOver | Pending | Actual speech/announcement inspection required |
| Exact-head hosted CI | Pending | No claim |

See the task [evidence log](../quality/evidence/issue-469/README.md).
