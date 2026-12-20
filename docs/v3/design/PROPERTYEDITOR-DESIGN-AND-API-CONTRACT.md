# PropertyEditor — Fluent design and API contract (#483)

> **Task design / engineering contract · Bluent v3 · unreleased.** Scoped to Issue #483 and `v3/issue-483-propertyeditor`; it does not change the released 2.x component or approve any stable-branch release.

## 1. Scope and provenance

- Issue: [#483 — PropertyEditor, sequence 56/66](https://github.com/vrassouli/Bluent/issues/483).
- Task branch: `v3/issue-483-propertyeditor`; PR target: `bluent-v3` only.
- Canonical v3 reference: [PropertyEditor](../components/property-editor.md).
- Source: `src/Bluent.UI/Components/PropertyEditorComponent/`.
- Styles: `src/Bluent.UI/Styles/Components/_property-editor.scss`; imported by `components.scss`.
- Showcase: `/components/property-editors`, `src/Bluent.UI.Demo.Pages/Pages/Components/PropertyEditors.razor`.
- Focused tests: `PropertyEditorCollectionCommandTests.cs`, `PropertyEditorRenderSemanticsTests.cs` under `tests/RegexSampleGeneratorTest/`.
- Design source: canonical Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `93 · PropertyEditor anatomy, interactions & accessibility · #483` (`051a1ecc-751a-80d6-8009-1726412a584a`).

### Editable Penpot boards

| Board | ID | Scope |
| --- | --- | --- |
| 01 · Anatomy and public contract | `051a1ecc-751a-80d6-8009-1726413f9dbb` | Root anatomy, category/property rows, type-specific editors, nested editor, command boundary and public API |
| 02 · Nested editing, collection operations and responsive states | `051a1ecc-751a-80d6-8009-1726cb721c08` | Create/clear, item add/remove/reorder, empty/null/read-only, list vs set, undo/redo and narrow/RTL layouts |
| 03 · Accessibility, lifecycle and performance acceptance | `051a1ecc-751a-80d6-8009-1726cf62896d` | Label associations, read-only output, native button semantics, cascade, CommandManager ownership/disposal, 80-row probe and limitations |

The three boards are native editable Penpot content, not screenshots imported as a flat image. The design review is delegated AI review; no independent human designer signature or automated pixel-diff certification is claimed.

### Issue #654 — collapsible collection items (supplemental design)

- Issue: https://github.com/vrassouli/Bluent/issues/654.
- The parent PropertyEditor API remains governed by #483. The additional editable engineering board is **#654 · Collapsible collection item disclosure & identity**, on the same owned Penpot Page 93: board `7a328fe9-730b-808a-8009-203bb212bd6a`.
- The board is an AI-authored engineering proposal in DRAFT. It records compact collapsed headers, independent disclosure, the expanded nested-editor state, sibling Up/Down/Delete actions and the identity/keyboard contract. It is not independent human designer approval or pixel-diff certification.
- Implementation maps one existing `AccordionPanel` per item (`Accordion Multiple`). Its native heading/disclosure button owns `aria-expanded`, `aria-controls`, Enter/Space and collapse focus restoration; its `HeaderAction` slot owns separate item actions. No duplicated disclosure semantics or JavaScript layer is introduced.
- Header summary selection is presentational only and does not mutate or replace the underlying model. The preferred scalar summary fields are Name, Title, DisplayName and Text; unlabelled types use a safe type/index fallback.
- The renderer's `@key` is a reconciled row identity: unique references retain identity through structural changes; unique scalar values are retained while unambiguous; repeated equal entries and null occurrences reset after an ambiguous sequence change to avoid assigning a prior expanded state to a different occurrence. Existing command/history item equality and index validation remain authoritative and unchanged.
- The demo adds a six-item built-in Review checkpoints collection while preserving the separate `Approvers` custom-provider/virtualized example. This deliberately demonstrates disclosure usability without expanding the built-in renderer into a virtualization/data-provider feature.
## 2. Product decisions

### Reflection and root ownership

1. Reflect only public instance properties with public getters; exclude indexers and `[Browsable(false)]`.
2. Group by `CategoryAttribute` when `Categorize=true`, present `General` first, and use `DisplayNameAttribute` for visible labels.
3. Keep the root model explicit: `EditorRootObject` wins when provided; otherwise it defaults to the root `Object` and cascades through nested and custom editors.
4. Model ownership and persistence stay with the host. A `PropertyEditor` edits the supplied instance; no auto-submit, server validation, API fetch or save endpoint is introduced.
5. Cache metadata by model type; do not cache property values across object instances.

### Editor mapping and extension ownership

- Existing Bluent controls own input semantics: TextField for convertible scalar text/date-like values, NumericField for numeric primitives, Checkbox for bool, SelectField for enums.
- Complex objects recurse through PropertyEditor, but each non-null Complex Property is an independent collapsed disclosure and defers the nested PropertyEditor subtree until expanded (Issue #736; see `PROPERTYEDITOR-COLLAPSIBLE-COMPLEX-PROPERTIES-DESIGN-AND-API-CONTRACT.md`). A nullable/constructible property can be cleared or created only when the property has a public setter and the parent context is writable; Clear remains available while collapsed and Create opens the new object.
- Enumerable values use per-item nested editors. `IPropertyEditorProvider` chooses a custom component by PropertyInfo; `IPropertyEditorTypeRegistry` exposes a deliberate set of concrete derived types.
- Custom editors receive Property/Object/LabelWidth/ValueUpdated and the read-only/root cascades. They should mutate through the cascading PropertyEditor command path rather than silently bypassing shared history.

### Collection rules

- Mutable `ICollection<T>` / `IList` collections can add and remove; only stable, mutable indexable `IList` / `IList<T>` collections expose move controls.
- `XmlArrayItemAttribute` may enumerate allowed add types; otherwise infer a declared array/generic enumerable item type. Do not construct abstract/interface types or reference types without a public parameterless constructor.
- Keep null entries representable. Item identity and original list index are retained by undoable commands. Reference objects match by identity; values/strings match by value. Unexpected external mutation must fail clearly rather than removing another equal reference.
- `CommandManager` remains the optional host-owned command-history boundary. The root editor owns its event subscription and releases it in `DisposeAsync`.

- Each built-in item is an independent native AccordionPanel disclosure inside `Accordion Multiple` with `HeaderAction=AccordionHeaderAction.Toggle`; default Expand-only mode is not collapsible. Keep item actions in the sibling HeaderAction slot and the nested editor in ChildContent; do not make those actions descendants of the disclosure button.
- A stable collection snapshot preserves each occurrence's key; on structural changes keep a key only where the item is unambiguously identifiable. Ambiguous duplicate/null/value occurrences get new keys so an old expanded state cannot be attributed to an uncertain row.
- Disclosure must not alter command order, collection callbacks, read-only propagation, nested PropertyEditor ownership or the root-owned CommandManager subscription. Use the existing `AccordionPanel.DeferredLoading` to instantiate a nested PropertyEditor only while expanded and dispose that subtree on collapse; the collection row and its sibling actions remain available. Model state and root command history survive; nested component-local transient state is recreated on reopen.
### Explicit non-goals

No public Size/Density API, built-in virtualized nested collection, remote provider/fetch API, async loading/error parameter, validation summary, save/submit callback, collection selection model, grid/tree/toolbar role, keyboard roving model, focus trap, remote persistence service or new global design token is introduced. An application can replace an enumerable property renderer through `IPropertyEditorProvider`; the demo uses that seam for a custom virtualized summary and separate detail editor. Large or remote datasets need a different data-display composition owned by the application.

## 3. Fluent 2 mapping

| Design concern | PropertyEditor decision | Fluent relationship / Bluent extension |
| --- | --- | --- |
| Field labels and controls | Reuse existing Bluent TextField, NumericField, Checkbox and SelectField | Aligns with Fluent input primitives; the editor composes existing controls rather than inventing new inputs |
| Object grouping | Category headings and grouped property rows | Bluent composition extension; no claim that Fluent 2 ships an equivalent reflection editor |
| Nested content | Recursive child editors with visible logical nesting | Bluent composition extension; model ownership stays outside the component |
| Read-only state | Output semantics and inherited read-only cascade | Native semantic output; not a new Fluent field state API |
| Collection operations | Independent add/remove/move buttons and per-item property rows | Bluent extension; no implicit grid, toolbar or listbox keyboard semantics |
| Undo/redo | Optional CommandManager supplied by the host | Bluent command-history integration; not a Fluent input primitive |
| Custom editors | Provider and allowed-derived-type registries | Bluent extension points, not a general arbitrary reflection plugin loader |

The implementation follows Fluent principles of clear hierarchy, restrained neutral surfaces, predictable control semantics, visible focus through child controls, responsive wrapping and logical RTL layout. It uses Bluent-owned approved theme roles; third-party Fluent reference colors are not copied into new global tokens.

## 4. Accessibility and responsive contract

- Every generated field label is associated with its control ID where the child supports label/ID association.
- Read-only values render as output content, not disabled fake inputs.
- Null root, empty object, null nested value, null collection and empty collection are separately announced using existing status/message semantics.
- Add/remove/move are regular named buttons; native child control keyboard behavior is preserved. No extra collection-level role is added without a corresponding keyboard interaction model.
- Root-level cascade must persist through recursive editors and custom DynamicComponent editors.
- At narrow widths, labels and rows can wrap and nested boundaries collapse logically. CSS uses inline/block properties; RTL inherits from the host `dir`.
- Forced-colors surfaces use system colors. Native OS High Contrast and spoken screen-reader acceptance must be recorded only if directly tested.
- Light/Dark appearance inherits existing application theme roles; no per-component theme switch is added.

## 5. Lifecycle and performance

- Reflection discovery is cached per Type.
- The root PropertyEditor subscribes to the shared CommandManager only once; nested instances do not subscribe independently. Disposal removes the event handler.
- No JavaScript module, global event listener, DOM observer or JS disposal path is introduced.
- The built-in EnumerableEditor materializes and renders every row; a large collection therefore creates a large render tree. The demo separately proves the public custom-provider route with an 80-item `Virtualize` summary, fixed 64px rows, async cancellation and a selected-item detail editor. This is an application-owned virtualization pattern, not a built-in collection virtualization API or benchmark claim.
- Host owns async loading, error presentation, authorization, input validation, persistence and save points. Getter/setter exceptions are not silently hidden by a fake success surface.

## 6. Public source, event and render-mode risk matrix

### Event and ownership review

| Surface | Contract | Risk / mitigation |
| --- | --- | --- |
| `Object` / `EditorRootObject` | Caller owns the mutable model; explicit root wins, otherwise the top-level Object is cascaded. | Replacing a model while retaining an old command history can make undo preconditions stale; the host must reset/rebase history when replacing model identity. |
| `PropertyUpdated` | Fires for editor-originated property and supported collection mutations. | Undo/Redo are command-history operations and rerender through `CommandManager.CommandExecuted`; they do not replay `PropertyUpdated`. Consumers should observe the model/history event they actually need. |
| `CommandManager` | Optional host-supplied history shared by nested editors. One root editor subscribes; nested editors do not attach duplicate event handlers. | External mutation may invalidate command preconditions. Commands fail fast rather than silently targeting another equal reference; the host coordinates model replacement and `Reset`/save points. |
| Custom editor callbacks | Provider components receive Property/Object/LabelWidth/ValueUpdated plus read-only/root cascades. | A custom editor that mutates the model without the cascading PropertyEditor command path bypasses shared Undo/Redo; this is a consumer-owned extension responsibility. |
| Disposal | Root unsubscribes from CommandManager during asynchronous disposal; nested editors own no separate subscription. No JS module/global DOM observer is used. | Interactive hosts must allow normal component disposal during navigation/circuit teardown. Provider-owned async work must cancel/dispose its own requests (demonstrated in the custom demo editor). |
| Reflection / accessors | Public instance getters are inspected; values are read from the current instance and formatted using `CurrentCulture`. | User getters/setters can throw or have side effects; the component does not hide exceptions behind a fake validation/save surface. Consumers should expose safe view models. |

### Hosting and render-mode risks

| Hosting mode | Supported behavior / ownership | Risk and acceptance boundary |
| --- | --- | --- |
| Static SSR | Initial model reflection and HTML output can render on the server. | Static HTML is not an interactive editing session: event handlers, command history actions and `PropertyUpdated` callbacks require an interactive render mode. Do not infer live editing from prerender markup. |
| Interactive Server | Model reflection and mutations execute in the server circuit; the circuit retains the supplied object and CommandManager state. No PropertyEditor-specific JS interop is required. | Field edits and collection actions traverse the circuit; large/deep object graphs increase server render work and round trips. Circuit interruption/disposal must not be confused with persistence; the host owns reconnect, authorization, validation and saving. |
| Interactive WebAssembly | Reflection, editing and CommandManager execute in the browser process over the client-side model instance. No PropertyEditor-specific network or JS dependency exists. | Large object graphs consume browser memory/CPU and nested eager collections increase DOM/render-tree cost. Remote loading/saving must be implemented by the app/provider, not inferred from the component. |
| Prerender + interactive hydration | Initial static output may be followed by interactive component activation. The component itself introduces no JS initialization state. | The host should keep model initialization deterministic across prerender/activation; component subscriptions are established/disposed with the interactive instance. Do not treat the prerender instance's in-memory history as a persisted command log. |

Culture and direction remain host-owned: field parsing/formatting and read-only `IFormattable` output follow `CurrentCulture`; labels and Persian sample metadata are independent of the host `dir`, which drives logical layout. Local culture regression verifies `fr-FR` decimal output. Browser coverage is local WebAssembly Debug only; Interactive Server, real SignalR reconnect/circuit teardown and Static SSR editing semantics have not been browser-validated in this task.

## 7. Implementation parity and retained evidence

See [API/asset inventory](PROPERTYEDITOR-API-ASSET-INVENTORY.md), [canonical component page](../components/property-editor.md) and [Issue #483 evidence](../quality/evidence/issue-483/README.md). Penpot board state and exact commit should be refreshed at final review. The local Chrome/WASM evidence is 22/22; it does not substitute for Interactive Server/SignalR or native assistive-technology acceptance. The board text is not an independent designer sign-off, and diagnostic browser screenshots are not an automated pixel-diff baseline.
