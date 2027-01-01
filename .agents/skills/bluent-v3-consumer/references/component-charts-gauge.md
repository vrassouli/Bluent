# Gauge — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Gauge

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Gauge
- Family: Gauge
- Demo route: /components/gauges
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Colors | System.Collections.Generic.Dictionary`2<Double,String> | parameter | No | Not explicitly initialized in source |
| DialClass | String | parameter | No | Not explicitly initialized in source |
| DisableAnimation | Boolean | parameter | No | Not explicitly initialized in source |
| EndAngle | Int32 | parameter | No | 45 |
| FormatValue | System.Func`2<Double,System.Threading.Tasks.Task`1<String>> | parameter | No | value => Task.FromResult(value.ToString(CultureInfo.CurrentCulture)) |
| GaugeClass | String | parameter | No | Not explicitly initialized in source |
| HideValue | Boolean | parameter | No | Not explicitly initialized in source |
| Max | Double | parameter | No | 100 |
| Min | Double | parameter | No | Not explicitly initialized in source |
| Radius | Int32 | parameter | No | 40 |
| StartAngle | Int32 | parameter | No | 135 |
| Value | Double | parameter | No | Not explicitly initialized in source |
| ValueClass | String | parameter | No | Not explicitly initialized in source |
| ValueDialClass | String | parameter | No | Not explicitly initialized in source |
| ViewBox | String | parameter | No | Not explicitly initialized in source |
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
- GetLabelAsync(Double):System.Threading.Tasks.Task`1<String> | generic=0

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and boundaries

`Gauge` is a Bluent Charts extension rendered by the independent `svg-gauge` SVG library. It is **not** a Chart.js chart and does not participate in Chart/Dataset composition. It is a read-only measurement display, not a slider, input, progress workflow, or interactive control.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- TypeScript: `src/Bluent.UI.Charts.Scripts/src/SvgGauge.ts`
- Built asset: `src/Bluent.UI.Charts.Scripts/dist/bluent.ui.charts.js`, copied into the Charts package by its script build.
## Parameter updates and validation

The component validates each parameter set:

- `Min`, `Max`, and `Value` must be finite.
- `Max` must be greater than `Min`.
- `Radius` must be positive.
- Every configured color threshold must be finite and every color string non-empty.

The SVG gauge library exposes value updates but no options-update API. When configuration changes, the Bluent adapter disconnects its owned observers/listeners, clears only the SVG subtree it owns, and creates a new SVG instance using the current configuration. The host element and its Blazor-owned attributes remain in place. Configuration changes include range, angles, radius, value visibility, classes, ViewBox, and threshold colors.

Value changes are then applied to the configured instance. A value-only change may animate unless `DisableAnimation` is true; a reconfiguration applies the current value without animating the rebuild. A formatter change refreshes the value label without requiring a consumer API change.
## Value, ranges, and colors

The Bluent adapter normalizes every finite incoming value to the configured `Min`–`Max` interval before passing it to the SVG library and `FormatValue`. The host `aria-valuenow`, visible SVG label, and formatted `aria-valuetext` therefore describe the same clamped value. The component does not rewrite the caller's bound/model Value; an application can still observe an out-of-range input and decide how to reconcile its domain model.

When `Colors` is omitted, the renderer uses the existing Bluent Fluent palette variables for green, marigold, dark orange, and red thresholds. The neutral dial and value text use `--colorNeutralStroke2` and `--colorNeutralForeground1`; typography uses `--fontFamilyBase`. The variables resolve in the nearest active Bluent theme. When a caller supplies `Colors`, valid CSS stroke colors in that threshold map are authoritative and are not replaced by theme defaults. Non-finite keys, empty strings, and strings that fail browser `CSS.supports("stroke", color)` validation are ignored; if no valid entries remain, the Fluent default threshold map is used.

The demo provides three threshold presets and edits the existing `Colors` parameter; these are demo choices, not new component variants.
## Accessibility

The stable host `div` owns `role="meter"`, `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`. A consumer must provide a meaningful accessible name with `aria-label` or `aria-labelledby`. When `FormatValue` resolves, the text is also reflected through host `aria-valuetext`.

The generated SVG is decorative to assistive technology (`aria-hidden="true"`, `focusable="false"`). It does not create a keyboard stop, slider interaction, drag handle, or point-level semantic controls. The component is read-only.

The Gauge is not an adequate sole representation of decision-critical information. Provide nearby equivalent text, a status description, or a data table where the application needs users to inspect or compare the value. Do not convey state by color alone.

The host owns its meter attributes. The SVG dependency requires `StartAngle > EndAngle`; the component rejects equal or reversed ordering before JS initialization. Conflicting `AdditionalAttributes` for `role`, `id`, `class`, `style`, and the generated `aria-value*` attributes are not allowed to replace component-owned values. Consumer-provided naming, `dir`, and unrelated data/ARIA attributes are preserved.
## Theme, direction, and responsive behavior

- SVG geometry scales to the host inline width and keeps its aspect ratio. The default 135°–45° dial is a 270° arc; the value arc length is proportional to the normalized Min–Max value (72% = 194.4°). Both track and value arc use a 9-unit SVG stroke, with a round cap on the value arc.
- The host inherits direction; RTL does not reverse numeric range semantics.
- Theme ancestor class/style and Bluent theme data-attribute changes refresh the neutral track/text presentation.
- Forced Colors uses system `CanvasText` for the neutral track and text, and system `Highlight` for the value arc. The caller threshold map remains untouched; exiting Forced Colors re-applies the current threshold color to the value arc.
- The SVG does not add a separate motion system. Value animation remains controlled by `DisableAnimation`; `prefers-reduced-motion: reduce` always bypasses the animated SVG update and writes the value without a timed transition.
- The active Bluent theme's CSS variables provide the default palette. Explicit `Colors` remain consumer-owned.
## Lifecycle

The adapter owns one SVG subtree, a theme MutationObserver and media-query listeners. Reconfiguration and disposal disconnect these subscriptions before replacing/clearing SVG nodes. Async `FormatValue` responses are request-versioned: an older response cannot overwrite a newer value or a disposed/reconfigured instance. Interop disposal releases the Gauge JS object, module and .NET object reference; a disconnected InteractiveServer circuit is tolerated.
## Usage

```razor
@using Bluent.UI.Charts.Components

<Gauge Min="0"
       Max="100"
       Value="@availability"
       FormatValue="FormatAvailability"
       aria-label="Service availability"
       Style="width: 100%; max-width: 240px;" />

@code {
    private double availability = 72;

    private static Task<string> FormatAvailability(double value) =>
        Task.FromResult($"{value:N0} percent");
}
```
