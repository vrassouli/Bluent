# Chart Title — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Title

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Title
- Family: Chart
- Demo route: /components/chart-titles
- Consumer role: nested-child
- Parent component: Chart
- Composition: Title supplies the Chart title.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Bottom | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Display | Boolean | parameter | No | true |
| Family | String | parameter | No | Not explicitly initialized in source |
| Left | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Right | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Size | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Text | String | parameter | Yes | default! |
| Top | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| Weight | String | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

None recorded in the compiled contract.
### Cascading parameters (not consumer-settable)

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Chart | Bluent.UI.Charts.Components.ChartJs | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Dispose():Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Charts.Components.ChartJs

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

`Title` is the primary heading child of `Chart` in `Bluent.UI.Charts`. It configures the built-in Chart.js title plugin. Chart.js paints the title into the parent canvas; `Title` does not render an independent Blazor element, heading, text node, canvas or interactive control.

The title is the primary visual heading for the plotted data. When a `Subtitle` is also present, the subtitle remains secondary supporting context. The existing Fluent theme adapter uses the primary foreground for Title and the secondary foreground for Subtitle.

The parent `Chart` owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas theme resolution, drawing direction, keyboard/focus/live-region behavior and data alternatives. Chart.js draws the title inside the canvas.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Theme integration: `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Design/API contract: CHART-TITLE-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: CHART-TITLE-API-ASSET-INVENTORY.md
## Usage and composition

Declare one `Title` inside a `Chart`, normally before `Subtitle` and the other chart configuration children:

```razor
<Chart role="img"
       aria-label="Monthly revenue, including actual, forecast and target values."
       aria-describedby="revenue-data-description">
    <Title Text="@chartTitle"
           Display="@showTitle"
           Family="Segoe UI"
           Size="20"
           Weight="600"
           Style="normal"
           Bottom="10"
           Top="4" />
    <Subtitle Text="Actual, forecast and target · USD thousands" />
    <Dataset Data="@actual" Label="Actual" />
</Chart>
<table id="revenue-data-description">
    <!-- Equivalent semantic data for the chart. -->
</table>
```

Use one `Title` child per `Chart`. The parent stores plugins by their Chart.js key (`title`); two simultaneous title children would attempt to register the same key. Change parameters on the existing child instead.
## Parameter updates and lifecycle

- `OnInitialized` validates the cascading `Chart`, creates the existing `ChartTitlePlugin` from the current values and registers it with the parent.
- `Dispose` removes the registered plugin from the parent and clears the local reference.
- Disposal is safe before registration and idempotent after removal.
- The parent `Chart` rebuilds current options from its plugin collection during its normal render/update lifecycle.

The source uses the existing `ChartFontConfig` and `ChartPaddingConfig` mappings. There is no Title-specific JavaScript module, observer, event listener, CSS asset or localization resource.
## Visual hierarchy, theme and Fluent relationship

`Title` is the primary chart heading, not a standalone Fluent heading control. Its typography and foreground are resolved through the parent Chart.js canvas adapter:

- Title uses the existing primary Fluent foreground role.
- Subtitle uses the existing secondary foreground role and remains visually subordinate.
- Explicit consumer Chart.js plugin options are applied after theme-derived defaults and retain precedence.
- The API exposes font family, size, weight, style and four-side padding only. Alignment, position, direction and other Chart.js options are not invented as new `Title` parameters.

Light/Dark theme updates, Forced Colors system colors, Reduced Motion behavior, responsive canvas sizing and resize lifecycle remain parent `Chart` responsibilities. No Title-specific token, CSS rule or animation is introduced.
## Canvas accessibility and interaction boundary

The title is painted inside the Chart.js canvas. It is not a separate DOM heading and is not independently exposed as a focusable node.

- Do not add a `role`, `tabindex`, `aria-label`, keyboard handler, callback or focus behavior to `Title`.
- `Chart` remains the sole owner of canvas accessible naming, focus, keyboard navigation and its polite live region.
- Consumers must give the chart a meaningful accessible name/description and provide an equivalent semantic data table or textual summary for decision-relevant values.
- A canvas accessible name or painted title does not expose plotted values to assistive technology.
- Hiding or changing the painted title does not remove the consumer's responsibility to keep the parent chart's accessible name meaningful.

The RTL chart specimen in the demo uses Persian title text under an RTL parent. The title follows the parent canvas drawing context; there is no independent Title direction parameter. RTL must not reorder datasets or category values.

Browser-emulated Forced Colors and Reduced Motion are separate from native operating-system contrast testing. Chromium accessibility-tree inspection is not spoken screen-reader verification.
