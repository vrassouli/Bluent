# SplitPanel API and asset inventory · #480

## Public component

`Bluent.UI.Components.SplitPanelContainer` (`Bluent.UI`)

### RenderFragment parameters

`Header`, `Footer`, `StartSide`, `EndSide`, `Top`, `Bottom`, `Start`, `End`, `Center`.

### Resize modes

`HeaderResizeMode`, `FooterResizeMode`, `StartSideResizeMode`, `EndSideResizeMode`, `TopResizeMode`, `BottomResizeMode`, `StartResizeMode`, `EndResizeMode`. Type: `ResizeMode`; default: `Auto`.

### Size bounds

Eight existing nullable integer `*MaxSize` parameters and eight additive nullable integer `*MinSize` parameters: Header, Top, Bottom, Footer, Start, StartSide, End, EndSide. Unit: CSS px.

### Methods and inherited contract

- `SetSize(SplitArea area, int size)` remains public; values are clamped to region bounds.
- Base component properties such as `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip API remain inherited.
- `SplitArea` remains the existing public enum type under `Bluent.UI.Components.SplitPanelComponent.Internal`; no type relocation is made in this task.

## Internal component/interop assets

- `SplitPanel`, `PanelResizer`, `SplitArea`, `ResizeMode`.
- `SplitPanelResources.resx` and `SplitPanelResources.fa-IR.resx` (eight accessible names and pixel value text).
- `_split-panel.scss` (logical separator placement, hover, visible focus and forced-colors outline).
- `IDomHelper` / `DomHelper` pointer registrations and separator keyboard default suppression.
- Existing `bluent.ui.js` bundle is generated from the TypeScript source; do not hand-edit the generated bundle.

## Demo and tests

- `src/Bluent.UI.Demo.Pages/Pages/Components/SplitPanels.razor`, route `/components/split-panels`.
- `tests/RegexSampleGeneratorTest/SplitPanelRenderSemanticsTests.cs`.

## Documentation and migration

- `docs/v3/components/split-panel.md`.
- `docs/v3/design/SPLITPANEL-DESIGN-AND-API-CONTRACT.md`.
- `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M68.
- `CHANGELOG.md`.
- `.agents/skills/bluent-v3-splitpanel/SKILL.md`.
