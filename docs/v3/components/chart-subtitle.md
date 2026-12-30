# Chart Subtitle (v3 · Issue #532)

> Unreleased Bluent v3 child-component reference. Existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Purpose and ownership

Subtitle is a declarative child of Chart in Bluent.UI.Charts. It configures the built-in Chart.js subtitle plugin and contributes no separate Blazor element, canvas, DOM text node or interactive control.

The subtitle is supporting context below the chart title and before plotted content. Its typography remains visually secondary to the title. The Fluent theme adapter resolves the subtitle foreground from the existing secondary text role; the title continues to use the primary foreground role.

The parent Chart owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas theme resolution, canvas direction, keyboard/focus/live-region behavior and data alternatives. Chart.js draws the subtitle into the canvas.

- Package: Bluent.UI.Charts
- Namespace: Bluent.UI.Charts.Components
- Source: src/Bluent.UI.Charts/Components/Subtitle.cs
- Internal plugin: src/Bluent.UI.Charts/ChartJs/ChartSubtitlePlugin.cs
- Font mapping: src/Bluent.UI.Charts/ChartJs/ChartFontConfig.cs
- Padding mapping: src/Bluent.UI.Charts/ChartJs/ChartPaddingConfig.cs
- Theme integration: src/Bluent.UI.Charts.Scripts/src/ChartJs.ts
- Parent: [Chart composition (#486)](chart-composition.md)
- Design/API contract: [CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md](../design/CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [CHART-SUBTITLE-API-ASSET-INVENTORY.md](../design/CHART-SUBTITLE-API-ASSET-INVENTORY.md)
- Migration: M103 in [MIGRATION-IMPACT-LEDGER.md](../design/MIGRATION-IMPACT-LEDGER.md)
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor
- Tests: tests/RegexSampleGeneratorTest/ChartSubtitleRenderSemanticsTests.cs
- Evidence: [issue-532 evidence](../quality/evidence/issue-532/README.md)
- Review: [issue-532 review](../quality/reviews/issue-532.md)
- Task Skill: .agents/skills/bluent-v3-chart-subtitle/SKILL.md

## Public API

The component declares exactly ten direct Parameter properties:

| Parameter | Type | Default | Behavior |
| --- | --- | --- | --- |
| Display | bool | true | Shows or hides the built-in Chart.js subtitle. |
| Text | string | required (EditorRequired) | Text painted as the subtitle. |
| Family | string? | null | Optional font family. |
| Size | int? | null | Optional font size. |
| Weight | string? | null | Optional font weight. |
| Style | string? | null | Optional font style. |
| Bottom | int? | null | Optional bottom padding. |
| Left | int? | null | Optional left padding. |
| Right | int? | null | Optional right padding. |
| Top | int? | null | Optional top padding. |

Subtitle receives its parent through a cascading property named Chart. It must be nested inside a Chart; initialization/parameter application without a parent raises InvalidOperationException.

Subtitle derives directly from ComponentBase and implements IDisposable. It does not inherit the Bluent visual or Tooltip parameter surface. It has no direct ChildContent, Id, Class, Style, AdditionalAttributes, event, callback, binding, role, keyboard or focus API. No public CLR member is added by this issue.

ChartSubtitlePlugin is an internal implementation type, not part of the public consumer API.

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
- OnParametersSet updates the currently registered plugin in place. It does not replace the plugin or append a second instance.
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

## Known #411 finding

The historical #411 report concerns dynamic Legend and Tooltip configuration. Those child plugins were captured only during initialization in the affected implementation. Subtitle already had an OnParametersSet update path and is not the source of that finding. Issue #532 adds direct regression tests for Subtitle's source-defined update and disposal contract; it does not change Legend or Tooltip behavior.

## Demo and verification

The Charts showcase exercises all ten Subtitle parameters on the main chart, including live visibility toggling. Separate dark-theme and Persian RTL chart specimens include their own subtitles.

Focused contract tests are in ChartSubtitleRenderSemanticsTests. Parent Chart composition and browser tests remain required because canvas rendering, keyboard, theme, direction and responsive behavior are owned by the parent.

This v3 reference is unreleased. Existing 2.x sources, docs, generated assets, NuGet packages and deployments remain unchanged.