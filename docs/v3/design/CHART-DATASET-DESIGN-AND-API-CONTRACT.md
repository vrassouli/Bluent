# Chart Dataset design and API contract (#509)

> Issue-specific engineering design proposal. The editable boards are source-owned Penpot artifacts, not human designer sign-off. Chart Dataset is an extension of Chart.js composition, not a stock Microsoft Fluent 2 control.

## Identity and design provenance

- Issue: [#509 — Chart Dataset<TKey,TValue>](https://github.com/vrassouli/Bluent/issues/509)
- Parent Epic: [#416](https://github.com/vrassouli/Bluent/issues/416)
- Independent family context: [#486 — Chart composition](https://github.com/vrassouli/Bluent/issues/486)
- Inventory routing: [#494](https://github.com/vrassouli/Bluent/issues/494), reference Page 39
- Owned editable design file: **Bluent v3 Design System**, Penpot file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Issue design page: **104 · Chart Dataset · #509**, page ID `98b14eb3-7de9-80c9-8009-19e1a4fed67a`
- Board A — anatomy and composition: `98b14eb3-7de9-80c9-8009-19e1caae74d6`
- Board B — public API and lifecycle: `98b14eb3-7de9-80c9-8009-19e1cd04669e`
- Board C — states, direction and acceptance: `98b14eb3-7de9-80c9-8009-19e1d1f6c178`
- Related Chart composition source design: the same file, Page 95 (the page-specific node ID is omitted here rather than copied from an unverified reference).
- Design state: editable engineering proposal; no independent designer approval or pixel-diff certification is claimed.

The issue-specific page is a separate traceable design artifact. Page 95 remains the Chart composition family design and is not repurposed or overwritten by this child issue.

## Design intent and component boundary

Dataset is an invisible declarative series contribution. It has no independent box, chrome, focus, surface or semantic role. The visible Chart host/canvas, legend, tooltip, axes, keyboard model and text/data alternative stay owned by the Chart parent.

The visual explanation therefore depicts a Chart surface with ordered series and the Dataset child declarations underneath it. The three editable boards cover:

1. **Anatomy/composition** — the Chart canvas and legend receive series contributions in the order declared by Blazor children; multiple series can use different chart types.
2. **API/lifecycle** — source-owned parameters and their defaults; cascading registration; parameter snapshot; shared-key projection; removal when the child is disposed.
3. **States/direction/acceptance** — populated/empty/missing-key/reordered-child scenarios; LTR and Persian RTL; Chart-owned keyboard/accessibility behavior; parent-owned themes, forced colors, reduced motion and responsive layout.

Do not create a Dataset visual style system or states that do not exist in the source contract. Dataset itself does not become disabled, loading, selected, hoverable or focusable.

## Source-derived API contract

Component source: `src/Bluent.UI.Charts/Components/Dataset.cs`.

| Parameter | CLR type | Default / requirement |
| --- | --- | --- |
| `Data` | `IEnumerable<KeyValuePair<TKey,TValue>>` | Required; `[EditorRequired]` |
| `ChartType` | `ChartType` | `ChartType.Bar` |
| `Label` | `string?` | `null` |
| `BorderColor` | `string?` | `null` |
| `BackgroundColor` | `string?` | `null` |
| `BorderWidth` | `int?` | `null` |
| `BorderRadius` | `int?` | `null` |
| `BorderSkipped` | `bool` | `false` |
| `Smooth` | `bool` | `false` |
| `FillTarget` | `FillTarget?` | `null` |

The component directly derives from `ComponentBase`, not the shared Bluent visual component base. `Chart` is a cascading parent property, not a user parameter. The type implements `IDisposable`; `Dispose()` removes its registration. No Dataset-specific event, two-way binding, rendered content, CSS/asset, Tooltip or inherited `Id`/`Class`/`Style`/AdditionalAttributes contract is present.

Do not add a public stable key, new chart type, drilldown, editing/export API, data provider API, events or global theme tokens in #509. Chart.js identity matching by type and label with positional fallback is a parent runtime behavior, not a Dataset contract change.

## Runtime and ownership rules

- Each parameter set captures `CultureInfo.CurrentCulture` and snapshots the `Data` enumerable exactly once.
- Each key is serialized using that captured culture. Keys must be stable and unambiguous when converted to strings.
- The Chart parent merges adjacent category ordering constraints into a shared sequence. It uses a stable topological merge, preserves first-seen order for unconstrained keys and reports conflicting labels on a cycle.
- Each Dataset projects values to the parent's shared sequence. Missing keys use `default(TValue)`; nullable values therefore remain null. Duplicate serialized keys use the first entry because the lookup uses `TryAdd`.
- Blazor child declaration order is the emitted dataset order. Registration must follow updated parameter/render order; disposal removes the child.
- Chart.js reuses datasets by chart type plus usable label; duplicate/absent labels use positional fallback under the unchanged API.
- Explicit caller dataset colors/options win over per-canvas Fluent-derived Chart defaults. Do not mutate global `Chart.defaults`.

### Issue #411 cross-reference

The category-order defect belongs to the parent Chart merge, not an independent Dataset sort. The stable topological merge and cycle diagnostic are implemented and tested by the #486 Chart composition work. #509 verifies that Dataset feeds the parent key sequence and projects against it; it must not add a second ordering algorithm. See the [Chart composition design/API contract](CHART-COMPOSITION-DESIGN-AND-API-CONTRACT.md) and the [#486 evidence](../quality/evidence/issue-486/README.md).

## Accessibility and behavior

- Dataset adds no focusable node, role, label, live region, key handler or tooltip service.
- Chart owns the canvas focus stop, arrow/Home/End/Escape navigation, active-point tooltip behavior and polite series/category/value announcement.
- Canvas accessible naming does not expose individual plotted values. Consumer composition supplies equivalent HTML table/text for important data.
- In RTL, category/data order remains unchanged; Chart controls legend and tooltip text direction. Never reverse keys merely because the host is RTL.
- Persian key text/digits must be tested under the culture used for serialization. Localized table content is consumer-owned.
- Dataset owns no motion or responsive behavior. Those concerns remain within Chart and the responsive host/container.

## Demo and implementation parity targets

The source-backed showcase is `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`, route `/components/charts`.

The dedicated “Dataset key alignment” example has two series with different month keys, a Bar/Line mixed composition, nullable decimal values, a native companion table and an update action. It demonstrates the parent's shared key order and missing-key null behavior without introducing a public API.

Implementation parity is judged against this contract and the three page-104 boards. Record exact tested code revisions and any mismatch in `docs/v3/quality/evidence/issue-509/README.md`. The design remains an engineering proposal until separately accepted; do not relabel the page or boards as approved merely because the implementation or build passes.

## Acceptance checklist

- [x] Separate editable design artifact exists in the owned Bluent v3 Penpot file.
- [x] Exact existing generic API and defaults inventoried from source.
- [x] #411 category ordering cross-reference recorded; parent merge ownership preserved.
- [x] Isolated branch exists from `bluent-v3`; task is tracked in Project #5.
- [x] Dedicated data alignment demo and its text alternative validated in a real browser (Edge WebAssembly, 7/7).
- [x] Focused renderer tests and full Release solution suite pass (8 focused tests; full solution suite 790/790).
- [x] Charts package and Demo.Pages Release builds pass with warnings as errors.
- [x] Docs, task Skill, migration, API/asset inventory and evidence are current.
- [x] Delegated AI source/diff/API/accessibility/design review is retained for exact implementation commit `df81934664cc7cb18d42fc42f06cf1b4f8174d7b` in [AI-REVIEW-2026-12-15.md](../quality/evidence/issue-509/AI-REVIEW-2026-12-15.md); browser/visual evidence and residual limits are recorded.
- [ ] PR targeting `bluent-v3` passes exact-head hosted CI.
