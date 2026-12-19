# Chart Title (v3 · Issue #533)

> Unreleased Bluent v3 child-component reference. Existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Purpose and ownership

`Title` is the primary heading child of `Chart` in `Bluent.UI.Charts`. It configures the built-in Chart.js title plugin. Chart.js paints the title into the parent canvas; `Title` does not render an independent Blazor element, heading, text node, canvas or interactive control.

The title is the primary visual heading for the plotted data. When a `Subtitle` is also present, the subtitle remains secondary supporting context. The existing Fluent theme adapter uses the primary foreground for Title and the secondary foreground for Subtitle.

The parent `Chart` owns the canvas and Chart.js instance, plugin serialization and updates, responsive sizing, per-canvas theme resolution, drawing direction, keyboard/focus/live-region behavior and data alternatives. Chart.js draws the title inside the canvas.

- Package: `Bluent.UI.Charts`
- Namespace: `Bluent.UI.Charts.Components`
- Source: `src/Bluent.UI.Charts/Components/Title.cs`
- Chart.js plugin: `src/Bluent.UI.Charts/ChartJs/ChartTitlePlugin.cs`
- Font mapping: `src/Bluent.UI.Charts/ChartJs/ChartFontConfig.cs`
- Padding mapping: `src/Bluent.UI.Charts/ChartJs/ChartPaddingConfig.cs`
- Theme integration: `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Parent: [Chart composition (#486)](chart-composition.md)
- Related child: [Chart Subtitle (#532)](chart-subtitle.md)
- Design/API contract: [CHART-TITLE-DESIGN-AND-API-CONTRACT.md](../design/CHART-TITLE-DESIGN-AND-API-CONTRACT.md)
- API/asset inventory: [CHART-TITLE-API-ASSET-INVENTORY.md](../design/CHART-TITLE-API-ASSET-INVENTORY.md)
- Migration: M104 in [MIGRATION-IMPACT-LEDGER.md](../design/MIGRATION-IMPACT-LEDGER.md)
- Demo: `/components/charts` — `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`
- Tests: `tests/RegexSampleGeneratorTest/ChartTitleRenderSemanticsTests.cs`
- Evidence: [issue-533 evidence](../quality/evidence/issue-533/README.md)
- Review: [issue-533 review](../quality/reviews/issue-533.md)
- Task Skill: `.agents/skills/bluent-v3-chart-title/SKILL.md`

## Public API

The component declares exactly ten direct Blazor `[Parameter]` properties:

| Parameter | Type | Default | Behavior |
|---|---|---|---|
| `Display` | `bool` | `true` | Shows or hides the built-in Chart.js title. |
| `Text` | `string` | required (`EditorRequired`) | Text painted as the primary chart heading. |
| `Family` | `string?` | `null` | Optional font family. |
| `Size` | `int?` | `null` | Optional font size. |
| `Weight` | `string?` | `null` | Optional font weight. |
| `Style` | `string?` | `null` | Optional font style. |
| `Bottom` | `int?` | `null` | Optional bottom padding. |
| `Left` | `int?` | `null` | Optional left padding. |
| `Right` | `int?` | `null` | Optional right padding. |
| `Top` | `int?` | `null` | Optional top padding. |

`Title` receives its parent through a cascading property named `Chart`. It must be nested inside a `Chart`; initialization or parameter application without a parent raises `InvalidOperationException`.

`Title` derives directly from `ComponentBase` and implements `IDisposable`. It does not inherit the Bluent visual or Tooltip parameter surface. It has no direct `ChildContent`, `Id`, `Class`, `Style`, `AdditionalAttributes`, event, callback, binding, role, keyboard or focus API. This issue preserves the existing direct API and does not add a CLR parameter, enum, service, dependency, JS export, stylesheet or localization resource.

`ChartTitlePlugin` is a public CLR helper already present in the Chart.js namespace and registered as a derived `ChartPlugin` serialization type. This issue preserves its current visibility and serialized shape; it is not an additional Razor component parameter or a new plugin-registration API. Normal consumers compose `<Title>` inside `<Chart>`.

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
- `OnParametersSet` validates the parent and updates the currently registered plugin in place. It does not append another plugin when text, visibility, font or padding changes.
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

## Known #411 finding

The historical #411 inventory includes chart-child dynamic-configuration gaps. Title already had an `OnParametersSet` update path, unlike the affected Legend/Tooltip implementation described there. This issue preserves that live-update behavior and adds focused regression tests. The lifecycle correction here is limited to Title disposal before registration and repeated disposal; it does not broaden the public API.

## Demo and verification

The Charts showcase binds all ten Title parameters on the live revenue chart, provides a title visibility toggle, exposes editable typography/padding fields, keeps the chart accessible name synchronized with the live title text, and includes separate Dark and Persian RTL specimens.

Focused source/API/render tests are in `ChartTitleRenderSemanticsTests`. Parent Chart composition and real-browser tests remain required because canvas rendering, keyboard, focus, theme, direction and responsive behavior are owned by the parent.

This v3 reference is unreleased. Existing 2.x sources, docs, generated assets, NuGet packages and deployments remain unchanged.
