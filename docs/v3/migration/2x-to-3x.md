# Bluent 2.x → 3.x migration guide

> **Status: pre-release migration guide in progress (Issue #424).** Bluent v3 is still an isolated, unreleased integration line. The examples below describe the current `bluent-v3` source contract; they are not instructions to install a public v3 NuGet package today. Do not mix a v3 source build with released 2.x packages in production. Existing released 2.x packages and documentation remain the supported production path until a separately approved v3 release exists.

This guide is written against two pinned source snapshots:

| Snapshot | Branch / commit | Purpose |
| --- | --- | --- |
| Bluent 2.x | `origin/dev` · `dde46873cbc5cd388b91e73bfa7ef199267e0136` | Current released 2.x source baseline used by the migration specimen |
| Bluent v3 | `origin/bluent-v3` · `1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6` | Current v3 integration baseline, including #421 / PR #743 |

When a consumer performs an approved upgrade after a release, pin **the same approved v3 package version** for the Bluent packages it uses and preserve the app's lock file. The test-only package versions used by the repository's migration sample are private local fixtures, not published versions.

## 1. Prerequisites and upgrade boundary

Before changing the app, capture its current package lock, .NET target framework, host/render modes, CSS/JS registrations, theme selection, custom CSS, browser support policy and a known-good 2.x deployment. Keep a reproducible 2.x build and deployment for rollback.

The five core package identities remain the same in the compared snapshots:

| Package / assembly | 2.x | v3 current source |
| --- | --- | --- |
| `Bluent.UI.Core` | `net10.0` | `net10.0` |
| `Bluent.UI` | `net10.0` | `net10.0` |
| `Bluent.UI.Charts` | `net10.0` | `net10.0` |
| `Bluent.UI.Diagrams` | `net10.0` | `net10.0` |
| `Bluent.UI.Utilities` | `net10.0` | `net10.0` |

The inspected Bluent PackageIds, assembly names, root namespaces and target framework remain unchanged. The sample's Microsoft ASP.NET Core package references change from `10.0.7` in 2.x to `10.0.16` in the current v3 baseline. That is a dependency delta to validate with the app's own SDK/runtime and security policy; it is not, on its own, evidence of a Bluent public API break. Do not suppress NuGet vulnerability warnings to make the old baseline appear clean.
The compiled public assemblies also report an assembly identity version change from `2.0.0.0` to `3.0.0.0` for all five inspected package assemblies. Reflection evidence paths are repository-relative so the JSON reports are portable across Windows and macOS checkouts. This is binding metadata, not a component parameter type change by itself. The test packages are unsigned (null public-key token); still validate the app's package graph and actual runtime binding, especially the WebAssembly/browser path, rather than assuming old compiled consumer binaries can be dropped in unchanged.

Keep the component namespaces (for example `Bluent.UI.Components`) and existing package names unless the specific package reference says otherwise. Do not infer namespace changes from a redesigned component or its internal folder structure.

## 2. Package and host migration

Update package references as one coordinated set. Do not leave `Bluent.UI` on one version and `Bluent.UI.Charts` or `Bluent.UI.Utilities` on another. The following is a template for an approved, published v3 release; replace the placeholder with the exact release version selected by the release process.

```xml
<ItemGroup>
  <PackageReference Include="Bluent.UI.Core" Version="APPROVED_V3_VERSION" />
  <PackageReference Include="Bluent.UI" Version="APPROVED_V3_VERSION" />
  <PackageReference Include="Bluent.UI.Charts" Version="APPROVED_V3_VERSION" />
  <PackageReference Include="Bluent.UI.Diagrams" Version="APPROVED_V3_VERSION" />
  <PackageReference Include="Bluent.UI.Utilities" Version="APPROVED_V3_VERSION" />
</ItemGroup>
```

Only include packages the app needs, but keep any Bluent package set it does use on the same approved version. The migration specimen deliberately uses PackageReference against two private, locally packed snapshots so that it tests consumer package resolution rather than only ProjectReference compilation.

For a WebAssembly consumer, retain its existing host builder and `AddBluentUI()` registration, unless the specific component service contract requires an additional registration. For an InteractiveServer/SSR consumer, the validated specimen uses:

```csharp
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();
builder.Services.AddBluentUI();

var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();
```

Do not add all Bluent services or render modes indiscriminately. Match the app's actual component use and hosting model. A server-rendered page can compile and return HTML while an interactive callback, a JS module, or an overlay host still fails later in the browser.

## 3. Razor API changes confirmed by the compiled comparison

### Switch — breaking inherited contract change

In 2.x, `Switch` inherited from `Checkbox<bool>`. The compiled v3 component derives from `BluentInputComponentBase<bool>` and owns a smaller, dedicated Switch surface. The 2.x inherited parameters `UncheckedLabel`, `IndeterminateLabel`, `Circular` and `Size` (`CheckboxSize`) are no longer Switch parameters. The `LabelPosition` parameter remains by name, but its type changes from `LabelPosition` to `SwitchLabelPosition`.

**Before (2.x):**

```razor
<Switch @bind-Value="_enabled"
        Label="Live updates"
        UncheckedLabel="Live updates off"
        LabelPosition="LabelPosition.Before"
        Circular="true"
        Size="CheckboxSize.Small" />
```

**After (v3):**

```razor
<Switch @bind-Value="_enabled"
        Label="Live updates"
        LabelPosition="SwitchLabelPosition.Before" />

@code {
    private bool _enabled = true;
}
```

The v3 visible/accessibility name is stable in both on and off states. Do not replace `Label` with a state-dependent label to reproduce `UncheckedLabel`; represent status separately (for example adjacent descriptive text or a separate status message) while preserving the same switch name. v3 supports `SwitchLabelPosition.Before`, `After` and `Above`. Its `Required` parameter is a decorative marker; native `required`/form validation semantics remain a separate HTML/EditContext concern. Review each old `Circular`/`Size` use manually; there is no one-to-one Switch replacement.

### Icon — compiled API preserved; viewport CSS added

The pinned 2.x and v3 snapshots retain the same Icon component and IconDefinition source/API; this is not a new-parameter migration. v3 adds a low-specificity root viewport: inline and block size are 1em, line-height is 1, SVG fills that root, and image artwork uses contain sizing. The effective size therefore follows the surrounding font size unless the consumer applies an explicit class/Style override. Keep consumer overrides after the package styles. Regular/Filled resolution falls back to Regular when the selected definition has no Filled source. Decorative/informative intent and image alt text remain consumer-owned; an icon-only interactive control must receive its accessible name on the control. No automatic alt/ARIA name or new public Size/Color parameter is provided.

### Label — one additive accessible-name parameter

The v3 Label keeps the native label/For association and the existing Info-content path. It adds optional InfoButtonAriaLabel for an explicit accessible name on the Info action. Without a non-whitespace override, the name is composed from the visible label text and localized resource. The Info action is rendered as a sibling Button, not inside the native label, and the shared Popover owns disclosure/focus/dismissal behavior. Required remains a visual marker only; the actual input owns required validation and disabled semantics. No mechanical change is required for consumers that do not use the Info action.

~~~razor
<Label Text="Account number"
       ForExpression="@(() => Model.AccountNumber)"
       Info="@AccountHelp"
       InfoButtonAriaLabel="More about the account number" />
~~~

### FileSelect — public surface retained; selection behavior tightened

The compared component keeps its existing parameters, callback names, public Remove/Clear methods and SelectedFile.File (IBrowserFile) model. MaxFiles continues to select single/multiple mode; there is no new Multiple parameter or upload API. The v3 behavior counts capacity across picker openings and rejects an over-capacity incoming batch as a whole while preserving the previous selection. With one slot remaining, the picker uses single-file mode. Successful selection awaits per-file callbacks in input order and then one detached OnChange snapshot; replacement, removal and clear use their documented callback order. Accept remains only a chooser hint—not file validation, authorization or server-side security. Re-test consumers that depend on partial acceptance, callback timing or mutable collection identity.

### CardHeader — no component API migration

CardHeader's Razor source files have identical blob hashes in the pinned 2.x and v3 snapshots. Its five existing direct parameters remain Image, Header, Description, Action and ContextualAction; the shared Id/Class/Style/AdditionalAttributes/Tooltip surface remains inherited. PR #676 adds the v3 demo/reference/tests, not a product API or runtime change. Parent Card continues to own surface, size, appearance, keyboard and whole-card interaction. CardHeader is presentational; independent child actions must not be nested inside an interactive whole-card root. No consumer rename or new package dependency is required.

### Avatar — corrected spelling, legacy alias retained

**Before:**

```razor
<Avatar Initials="VR" InitialsSeperator="." />
```

**After:**

```razor
<Avatar Initials="VR" InitialsSeparator="." />
```

v3 retains `InitialsSeperator` as an `[Obsolete]` compatibility alias. The correctly spelled `InitialsSeparator` takes precedence. Update new code and remove the obsolete spelling after checking for duplicate values in the same component.

### DataGridColumn — additive name, legacy parameter retained

The v3 `DataGridColumn<TItem>` adds `Frozen`; the existing `Freezed` parameter is retained and still contributes to frozen-column behavior. Existing consumers do not need a mechanical rename. Prefer `Frozen` for new code, but test the DataGrid family as a whole because its internal DOM and virtualization structure changed (see CSS/DOM section).

### BadgeColor — additive enum member, old spelling retained

The compiled 2.x and v3 snapshots show the same existing `BadgeColor` names and numeric values. v3 adds `BadgeColor.Severe = 8` as the canonical Fluent spelling while retaining the legacy `BadgeColor.Sever = 4` member and its existing `.sever` class. This is additive: existing enum names and ordinals are unchanged, so consumers do not need to rename existing `Sever` references during the upgrade. Prefer `Severe` for new code.

### Nullable reference annotations and disposal contracts

The refreshed five-assembly reflection comparison reports five reference-nullability widenings. They are source-level nullable annotations; they do not change the CLR property type identity or by themselves alter runtime behavior. The concrete changes are:

| Property | 2.x contract | v3 contract | Consumer guidance |
| --- | --- | --- | --- |
| `NumericField<TValue>.ParsingErrorMessage` | `string`, initialized to an inline English message | `string?`, no inline initializer; null falls back to the component's localized resource | Existing non-null overrides continue to work. Code that reads the property should now handle null. Leave it null to use localized defaults. |
| `NumericField<TValue>.MinimumErrorMessage` | `string`, initialized to an inline English message | `string?`, resource fallback when null | Same guidance; v3 default wording is localized and uses the inclusive lower-bound message. |
| `NumericField<TValue>.MaximumErrorMessage` | `string`, initialized to an inline English message | `string?`, resource fallback when null | Same guidance; v3 default wording is localized and uses the inclusive upper-bound message. |
| `NumericField<TValue>.OverflowErrorMessage` | `string`, initialized to an inline English message | `string?`, resource fallback when null | Same guidance; v3 default wording covers out-of-range and non-finite numeric values. |
| `MdiTab.Parameters` value type | `Dictionary<string, object>?` | `Dictionary<string, object?>?` | Null remains permitted for the outer dictionary; v3 also annotates each value as nullable. Consumers reading entries should null-check values before casting/dereferencing. The CLR generic type identity is unchanged because nullable-reference annotations are compile-time metadata. |

For the four NumericField message parameters, supplying a custom non-null string remains the supported override. Passing or retaining null now deliberately selects the localized resource fallback. A consumer that reads the parameter property as a guaranteed non-null string may receive new nullable-flow warnings and should use a fallback or null check. For `MdiTab.Parameters`, no key or dictionary container contract changed; only the value's nullability annotation is widened.

The audit also finds 11 additive disposal-interface edges across nine exported types: `Checkbox<TValue>`, `Containers`, `MaskedField`, `MediaQuery`, `NumericField<TValue>`, `PropertyEditor`, `TextField`, `DrawingCanvas` and `Diagram`. There are **zero removed public interfaces** in the compared set. `Diagram` inherits the `IDisposable` and `IAsyncDisposable` contracts through `DrawingCanvas`. The implementations release their owned JS modules/listeners, host lease, or command-manager subscription as applicable. These additions make cleanup contracts explicit; they do not require consumers to add manual disposal when Blazor owns the component lifecycle.

## 4. CSS, themes and assets

Keep the normal package stylesheet links and preserve the consumer's cascade order. In the tested hosts, the package order is:

```html
<link href="_content/Bluent.UI/bluent.ui.theme.default.min.css" rel="stylesheet" />
<link href="_content/Bluent.UI/bluent.ui.components.min.css" rel="stylesheet" />
<link href="_content/Bluent.UI.Diagrams/bluent.ui.diagrams.min.css" rel="stylesheet" />
<link href="app.css" rel="stylesheet" />
```

Include the package assets that correspond to the packages used by the app. Keep consumer overrides after the package styles unless the app has an intentional, tested cascade policy. Do not move all styles into a global CSS layer as part of this migration.

In the compared OrderDesk snapshots, the ten brand Light/Dark theme CSS bundles are byte-identical and the stylesheet order is unchanged. The static-web-assets manifests expose the package endpoints under `_content/...`; a file not physically copied beneath the consumer's `bin/wwwroot` is not proof that the endpoint is missing. Test the actual published/static-asset endpoint, HTTP status, MIME, payload length and fingerprint.

The shared components CSS changed from 117,963 to 215,756 bytes in this consumer comparison. The global Bluent JS bundle changed from 57,525 to 121,140 bytes, Charts JS from 298,673 to 337,466 bytes, and package asset routes grew from 105 to 132. These are measurements of the pinned snapshots, not compatibility guarantees. Do not copy internal JS files into the app or call private exports directly. Keep host-provided Bluent services and package asset URLs; investigate any app code that invokes undocumented global functions.

### Known consumer-visible DOM/CSS hook changes

These are internal component markup/style changes found by source comparison. They may affect custom CSS or DOM selectors, but they are not automatically supported public CSS APIs. Audit the app before changing selectors.

| 2.x hook / structure | v3 observed output | Migration action |
| --- | --- | --- |
| Breadcrumb `li.seperator` | `li.separator` with `aria-hidden="true"` | Update a selector only if it targets the package's internal separator; keep app-owned selectors scoped to a consumer-owned wrapper. |
| DataGrid `.rowgroup.freezed` / `.rowgroup.main` with two virtualizers | Single row stream; row/cell structure uses `.data-row` and `.cell` | Remove assumptions about two independent row streams. Recreate custom column styling through column parameters/templates and consumer-owned classes; do not bind CSS to old virtualization wrappers. |
| RangeSlider `.min-thumb` / `.max-thumb` and `--min-progress` / `--max-progress` | `.lower-thumb` / `.upper-thumb` with lower/upper progress semantics | Retarget only deliberate custom thumb styling; verify both endpoints, pointer use, keyboard, horizontal/vertical modes and RTL. |
| Wizard `--wizard-spacing` / `--wizard-icon-size` and old transition rules for `.panels.forward/.backward` | `--wizard-step-gap`, `--wizard-step-size`, `.step-item`, `.step-action` and `.step-static`; `.panels` remains an internal layout node | Rebuild consumer overrides; direction classes may still occur in markup but the old direction-specific stylesheet behavior is not a one-to-one contract. Compare horizontal/vertical layout, keyboard focus and reduced motion. |
| DockContainer `.left-aligned` / `.right-aligned` | `.start-aligned` / `.end-aligned` | Replace physical-direction overrides with logical start/end selectors after checking the actual rendered mode and RTL. |

Other lexical class/variable differences exist. A name appearing in a minified bundle does not establish a supported selector contract; a missing name from a file does not prove a component never emits it dynamically. Do not bulk-rename or purge CSS utilities by grep count. For any custom CSS dependency, compare the rendered element, computed style, RTL behavior and the actual consumer breakpoint/host. The 12 absent 2.x custom-property names are traced, including the Tag font-weight naming quirk and split Tag/Wizard spacing, in [the Issue #424 CSS variable override audit](../quality/evidence/issue-424/css-variable-override-audit.md).

### RTL and responsive behavior

Keep the app's `dir`/locale ownership and use logical CSS properties for custom overrides. Validate at least one LTR locale and Persian RTL, narrow layouts (including the smallest supported consumer viewport), zoom/reflow, light/dark theme, keyboard focus and the application's actual overlay/dialog/drawer composition. The fact that the ten brand theme bundles are byte-identical between these two snapshots does not prove every component's geometry or custom override behaves identically.

## 5. Runtime and JavaScript interop

The compared snapshots contain new and changed package JS modules (including Calendar, Checkbox, NumericField, Slider/RangeSlider and Diagram FitToViewport modules), along with changed `bluent.ui.global.js`, `bluent.ui.js` and Charts JS. This is a package-internal implementation/asset delta. Do not treat generated module file names as consumer APIs or copy them into the host manually. Use documented component APIs and the package's existing static-web-asset registration.

Validate the actual render modes used by the app: static SSR/prerender where applicable, InteractiveServer, WebAssembly and browser initialization. Check the browser console, failed requests, MIME, callbacks, overlay hosts, disposal and reconnect/re-render behavior. The #424 OrderDesk sample now has a focused consumer smoke in all four Edge/Chrome × WebAssembly/production-published InteractiveServer pairings: the 2.x checkbox and v3 switch were named and toggled in each pairing; Chrome WASM additionally passed Space activation and a 390×844 Dark/RTL viewport check. This is focused interaction evidence, not exhaustive event/callback, navigation/history, validation/error, overlay/focus-restoration, lifecycle/disposal, all-breakpoint or CSS computed-style/pixel-parity acceptance. Do not equate this consumer smoke with the separate repository-level component compatibility matrix.

## 6. Automated Razor codemod

The repository's conservative helper is:

```bash
python3 scripts/quality/migrate_v3_razor.py samples/MyApp --check
python3 scripts/quality/migrate_v3_razor.py samples/MyApp --write
```

It currently changes only two deterministic patterns: `Avatar.InitialsSeperator` to `InitialsSeparator`, and literal `Switch LabelPosition="LabelPosition.Before|After"` to the corresponding `SwitchLabelPosition` values. It deliberately leaves old Switch `UncheckedLabel`, `IndeterminateLabel`, `Circular` and `Size` parameters untouched and emits manual-review diagnostics. It will not rewrite arbitrary expression values. Run it on a branch, inspect the diff, then compile and test the consumer. Its 7 unit tests cover successful rewrites, duplicate spelling, unrelated Checkbox attributes, unknown enum expressions and manual Switch warnings.

## 7. Validation checklist

For each target app, run the following against the approved v3 package version / source snapshot:

1. Restore and compile the existing consumer, including Razor generation, for every Bluent package it uses.
2. Compare exported assemblies, public component parameters, `EventCallback` signatures, enum values, namespaces, assets and dependency graph against the pinned 2.x baseline.
3. Run the same consumer routes in its actual SSR/InteractiveServer and WebAssembly render modes where applicable.
4. Exercise dialogs/popovers/menus, keyboard and focus, component disposal, callback completion, theme and asset resolution.
5. Run the browser matrix for Chrome and Edge, Light/Dark, LTR/Persian RTL, supported responsive widths, keyboard focus, forced-colors/reduced-motion emulation and console/network failures.
6. Inspect consumer-specific CSS cascade and overrides; verify custom utility classes, Bootstrap/Sass dependencies and asset load order.

Evidence that is not available in a given environment must remain marked unverified. Browser forced-colors emulation is not native Windows Contrast Themes; an accessibility tree snapshot is not spoken Narrator/NVDA/VoiceOver acceptance; a screenshot is not pixel-diff or human designer sign-off.

## 8. Rollback strategy

Keep the last known-good 2.x package lock and app artifact unchanged. Test migration on a separate branch/environment. If the upgrade fails, revert the coordinated Bluent package references and lock-file update together with any app-specific Razor changes, stylesheet/script registration changes and compatibility adapters. Redeploy the previously captured 2.x artifact and its matching static assets. Do not attempt an in-place downgrade while leaving v3 assets, altered Razor contracts or a newer transitive dependency graph behind.

## 9. Evidence and release boundary

The current sample and reports are under `samples/Bluent.Migration/` and `docs/v3/quality/evidence/issue-424/`. The compiled API and asset comparison tools are `tools/Bluent.MigrationAudit/`, `scripts/quality/analyze_v3_migration_api.py` and `scripts/quality/audit_v3_migration_assets.py`. The exact run commands and remaining acceptance gates are in the evidence README.

This guide is a source-backed migration work product for an unreleased v3 integration branch. It does not publish packages, make a release recommendation, change branch protection, modify any 2.x source or authorize a deployment. Existing 2.x consumer documentation remains authoritative until the v3 release process approves a version.


## Extended compiled API inventory — Issue #424 follow-up

The five-assembly reflection snapshot includes a separate inventory of exported concrete CLR classes assignable to `IComponent`: fully qualified type, namespace, CLR name, candidate tag name and generic status. It compares component candidates added/removed between the pinned 2.x and v3 snapshots. This is not a resolved Razor tag/alias inventory: consumer `_Imports.razor`, `@using`, aliases, tag-name collisions and actual markup usage must still be inspected.

For inherited/direct effective `[Parameter]` properties, the snapshot now captures the declaring type, attributes, `DefaultValueAttribute` metadata, `[EditorRequired]`, required-member metadata, public-setter availability, `init`-only setter state and `EventCallback` marker alongside the complete property type. Public interface additions/removals are compared separately from base-type changes.

`DefaultValueAttribute` is not a substitute for inspecting C# property initializers; reflection does not prove runtime defaults, `@bind` expansion, binding conventions, callback ordering, JS interop or lifecycle/disposal. Parameter metadata changes are therefore reported as review candidates. Complete binding/default semantics and actual Razor usage require source and consumer verification.

### DataGrid — accessible naming and frozen-column parity gate

The frozen-column defect is tracked separately in [Issue #746](https://github.com/vrassouli/Bluent/issues/746), currently Backlog; implementation must wait for that issue's Ready gate.

The v3 DataGrid exposes a semantic `role="grid"` root. The consumer must give that root an accessible name through `aria-label` or `aria-labelledby`; the migration specimen uses `aria-label="Orders"`. Do not rely on a name inferred from every header and data cell.

**Frozen-column migration gate:** the paired OrderDesk specimen exposed a v3 defect under horizontal scrolling: the frozen body cell remains sticky but its header scrolls away, in both LTR and RTL. The 2.x RTL baseline keeps the frozen header and body aligned. Consumers using `Freezed` / `Frozen` columns must not be treated as having verified visual parity until the DataGrid follow-up fixes the header/body behavior and real-browser regressions pass in both directions. See the #424 runtime evidence file `m129-datagrid-frozen-header-scroll-edge.json`.
