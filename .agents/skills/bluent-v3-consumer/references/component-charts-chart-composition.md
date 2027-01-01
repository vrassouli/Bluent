# Chart Composition — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Chart

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Chart
- Family: Chart
- Demo route: /components/charts
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- MergeOrderedLists(System.Collections.Generic.IEnumerable`1<System.Collections.IEnumerable>):System.Collections.Generic.List`1<String> | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Data and composition behavior

- Keys are converted using the culture captured with the snapshot. Values from each dataset are aligned to the merged category order; missing values use the type default.
- Category order is a deterministic topological merge of each dataset's adjacent ordering constraints. Unconstrained values retain first-seen order. A genuine cycle is an error and reports the labels involved.
- Blazor child order determines the emitted dataset order after dynamic child reordering.
- Empty category labels and removed datasets are applied as actual updates.
## Accessibility boundary

A canvas does not expose its plotted data as a semantic HTML table. Consumers should provide a concise accessible name/description through the inherited AdditionalAttributes surface (for example role=img and aria-label) and an equivalent HTML data table or textual summary for important values. The demo shows both.

The chart canvas is keyboard-operable without adding a public component parameter: it joins the Tab order, announces the first point on focus, uses ArrowLeft/ArrowRight to move between points (reversed in RTL), ArrowUp/ArrowDown to change series, Home/End to jump to the first/last point, and Escape to clear the active point. The currently selected series/category/value is announced in a polite live region; Chart.js also displays its active tooltip.
## Responsive canvas sizing

Chart renders its canvas in a dedicated `bui-chart-container` with `position: relative`, a full available inline width, `max-width: 100%` and `min-width: 0`. The canvas receives `bui-chart-canvas` and a logical `max-inline-size: 100%` constraint from the Bluent stylesheet. This prevents a stale intrinsic pixel width written by Chart.js from widening a narrow consumer layout.

The stylesheet preserves Chart.js' default aspect ratio by using `block-size: auto` while the canvas is constrained. Consumers who explicitly set `height` or `block-size` in the inherited Chart `Style` retain control: the component marks that canvas with `data-bui-chart-custom-height="true"`, excluding it from the default aspect-ratio rule. Keep caller IDs, classes, styles, ARIA and other unmatched attributes on the canvas itself.

The theme observer ignores style mutations that change only Chart.js-owned layout properties (`width`, `height`, `display`, `box-sizing`) while continuing to observe meaningful style/theme/class changes. This avoids turning a responsive resize into a redundant theme update animation.
