# Chart Subtitle — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Subtitle

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- CLR type: Bluent.UI.Charts.Components.Subtitle
- Family: Chart
- Demo route: /components/chart-subtitles
- Consumer role: nested-child
- Parent component: Chart
- Composition: Subtitle supplies the Chart subtitle.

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

Subtitle is a declarative child of Chart in Bluent.UI.Charts. It configures the built-in Chart.js subtitle plugin and contributes no separate Blazor element, canvas, DOM text node or interactive control.

The subtitle is supporting context below the chart title and before plotted content. Its typography remains visually secondary to the title. The Fluent theme adapter resolves the subtitle foreground from the existing secondary text role; the title continues to use the primary foreground role.

The parent Chart owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas theme resolution, canvas direction, keyboard/focus/live-region behavior and data alternatives. Chart.js draws the subtitle into the canvas.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- Design/API contract: CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: CHART-SUBTITLE-API-ASSET-INVENTORY.md
## Usage and composition

Declare one Subtitle inside a Chart, normally after Title. Bind the component parameters to parent-owned state to update the existing chart configuration when subtitle text, visibility, typography or padding changes.

    <Chart role="img" aria-label="Monthly revenue chart with actual and forecast values.">
        <Title Text="Revenue performance" />
        <Subtitle Text="@subtitle"
                  Display="@showSubtitle"
                  Family="Segoe UI"
                  Size="14"
                  Weight="400"
                  Style="normal"
                  Bottom="4"
                  Top="2" />
        <Dataset Data="@actual" Label="Actual" />
    </Chart>

Keep chart naming and the equivalent semantic data alternative on the parent/consumer composition. The subtitle is canvas-drawn and does not replace an accessible name, description, table or textual alternative.

Use one Subtitle child per Chart. The parent stores plugins by their Chart.js key (subtitle); two simultaneous subtitle children would attempt to register the same key. Change parameters on the existing child instead.
## Parameter updates and lifecycle

- OnInitialized validates the cascading Chart, creates the internal ChartSubtitlePlugin from current values and registers it with the parent.
- Dispose removes the registered plugin from the parent and clears the local reference.
- Disposal is safe when initialization did not register a plugin and is idempotent when called more than once.
- The parent Chart rebuilds its current options from the current plugin collection during its normal render/update lifecycle.

There is no Subtitle-specific JavaScript module, observer, event listener, CSS asset or localization resource.
## Canvas accessibility and interaction boundary

The subtitle is painted inside the Chart.js canvas. It is not a separate DOM heading or text element and is not independently exposed as a focusable node.

- Do not add role, tabindex, aria-label, a keyboard handler, callback or focus behavior to Subtitle.
- Chart remains the sole owner of canvas accessible naming, focus, keyboard navigation and its polite live region.
- The consumer must give the chart a meaningful accessible name/description and provide an equivalent semantic table or textual summary for decision-relevant data.
- A canvas accessible name or painted subtitle does not expose the plotted values to assistive technology.
- Subtitle visibility and styling do not change the parent Chart keyboard or data-announcement contract.
## RTL, responsive layout, theme and motion

- Subtitle text follows the drawing direction of the parent canvas. Chart.js TitleOptions is used for the subtitle plugin in the pinned Chart.js version; it does not expose an independent rtl or textDirection setting for this plugin. Do not invent one.
- RTL must not reorder datasets or category values. Persian text remains consumer-provided subtitle content.
- Chart owns the responsive canvas host and resize lifecycle. Subtitle contributes no fixed width, breakpoint, wrapper or CSS.
- The Fluent adapter resolves Title using the primary foreground role and Subtitle using the secondary foreground role. Explicit Chart.js plugin options, including an explicit subtitle color, retain precedence over these defaults.
- Light/Dark updates, Forced Colors system colors and Reduced Motion behavior remain parent Chart responsibilities. No Subtitle-specific token, motion or contrast API is introduced.

Browser-emulated Forced Colors and Reduced Motion are separate from native operating-system contrast testing. Chromium accessibility-tree inspection is not spoken screen-reader verification.
