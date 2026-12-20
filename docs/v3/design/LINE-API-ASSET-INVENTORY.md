# Line — public API and asset inventory (#537)

> Source audit for unreleased v3 work on `v3/issue-537-line`.

## Public component

| Item | Verified value |
| --- | --- |
| Component | `Bluent.UI.Diagrams.Components.Line` |
| Package | `Bluent.UI.Diagrams` |
| Source | `src/Bluent.UI.Diagrams/Components/Line.cs` |
| Model | `src/Bluent.UI.Diagrams/Elements/Basic/LineElement.cs` |
| Base type | `Microsoft.AspNetCore.Components.ComponentBase` |
| Cascading dependency | `DrawingCanvas` (required at runtime) |
| Lifecycle | `OnInitialized` registers one `LineElement`; `OnParametersSet` updates it; `Dispose` removes it |
| Own render tree | None; child contributes a model rendered through `DrawingCanvas` / `ElementHost` |
| Own style/JS/resource assets | None found for the Line wrapper |

## Direct parameter inventory

| Parameter | CLR type | Attribute | Default | Source effect |
| --- | --- | --- | --- | --- |
| `X1` | `double` | `[Parameter, EditorRequired]` | CLR default until supplied | First endpoint X |
| `Y1` | `double` | `[Parameter, EditorRequired]` | CLR default until supplied | First endpoint Y |
| `X2` | `double` | `[Parameter, EditorRequired]` | CLR default until supplied | Second endpoint X |
| `Y2` | `double` | `[Parameter, EditorRequired]` | CLR default until supplied | Second endpoint Y |
| `StrokeWidth` | `double?` | `[Parameter]` | `null` | SVG `stroke-width` |
| `Fill` | `string?` | `[Parameter]` | `null` | SVG `fill` |
| `Stroke` | `string?` | `[Parameter]` | `null` | SVG `stroke` |

No event/callback, bind contract, enum, nested component, DI service, JS import, package dependency, CSS selector or localization resource belongs to the Line wrapper based on inspected source. The localized accessible label and host keyboard behavior are shared DrawingCanvas/ElementHost assets, not Line resources.

## Model and SVG mapping

`LineElement` retains X1/Y1/X2/Y2, applies model drag offsets, computes normalized bounds and renders SVG `<line>` attributes. Model-only selection/dash/drag properties are not direct Blazor parameters and must not be projected onto the component API.

`DrawingCanvas.GetShapesAt` now uses finite-segment distance for Line, with 12 CSS px of screen-space slop converted through the current scale plus half of the rendered stroke width. Circle/Rect retain their original boundary tests. Focused geometry tests cover zoom, horizontal/vertical/diagonal/reversed/zero-length segments, stroke-width expansion and off-segment rejection.

## Demo inventory

| Direct parameter | Existing interactive fixture |
| --- | --- |
| X1 / Y1 / X2 / Y2 | `/components/basic-shapes`, Line fieldset; numeric inputs update on input |
| Fill | Line color input (`basic-line-fill`) |
| Stroke | Line color input (`basic-line-stroke`) |
| StrokeWidth | Line numeric input (`basic-line-stroke-width`) |
| Live parameter update | Line remains in the same `DrawingCanvas` while controls update |
| Light / Dark boundary | Shared light preview and explicit dark-surface specimen |
| RTL | Explicit RTL DrawingCanvas specimen; numeric geometry remains invariant |

This existing composite page already covers all seven direct parameters; this issue does not add a duplicate demo route. A future design may add a focused Line-only specimen only if the editable design proves a capability gap.

## Validation assets

- `tests/RegexSampleGeneratorTest/LineComponentContractTests.cs` — source/API, endpoint geometry, SVG markup, host focus/name ownership, in-place update/disposal and optional attribute omission.
- `tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs` — existing family/API and dynamic geometry regression coverage.
- `docs/v3/components/line.md` — standalone reference.
- `docs/v3/quality/evidence/issue-537/README.md` — task evidence and outstanding gates.
- `.agents/skills/bluent-v3-line/SKILL.md` — task handoff.

## Design asset status

The dedicated editable design is in the owned Penpot file **Bluent v3 Design System**, page 131 (`ece5d74f-da10-808d-8009-1f368614d490`): anatomy/API board `ece5d74f-da10-808d-8009-1f3801ab8580`, geometry/hit-testing board `ece5d74f-da10-808d-8009-1f37142a1a66`, accessibility/RTL/themes/responsive board `ece5d74f-da10-808d-8009-1f3716ca3b0f`. Boards are visually inspected and remain Engineering Design Draft; no design approval is claimed.
