# Radio Group — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## RadioGroup

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.RadioGroup`1
- Family: RadioGroup
- Demo route: /components/radios
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| ItemsLabelPosition | Bluent.UI.Components.LabelPosition | parameter | No | LabelPosition.After |
| Label | String | parameter | No | Not explicitly initialized in source |
| Orientation | Bluent.UI.Components.Orientation | parameter | No | Orientation.Horizontal |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | TValue | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<TValue> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<TValue>> | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.

### Enum members

#### Bluent.UI.Components.LabelPosition

After, Before

#### Bluent.UI.Components.Orientation

Horizontal, Vertical

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Deliberate semantics and Fluent boundary

The implementation chooses native HTML fieldset / legend grouping rather than recreating group semantics with a div[role=radiogroup]. This is the Bluent-specific markup decision for the v3 implementation: the child controls remain native radio inputs, the browser owns grouping through the shared native name, and the component remains a typed Blazor InputBase.

With a non-empty Label, the group renders a native fieldset with an associated legend. When the visible legend is omitted, the consumer must supply aria-label or aria-labelledby on RadioGroup. Each option must also have an accessible name, normally through Radio.Label or a suitable native accessible-name attribute on that option.

Every nested option renders a native input[type=radio] with:
- the same name as its sibling options;
- its own native value;
- a stable generated id and associated labels;
- a 16px visual indicator implemented as a second native `<label for="…">` hit target with `aria-hidden="true"`, so clicking the indicator activates the input even when the text caption is positioned before it;
- a separate `.option-label` native label that supplies the visible/readable option name;
- native disabled state when disabled at group or option level.

No custom JavaScript keyboard layer is used. The real-browser matrix verifies that the browser keeps the selected radio as the single Tab stop, enters an unselected group at its first enabled option, moves with Arrow keys, wraps within that group, skips disabled options, and selects with Space. Two adjacent groups that repeat the same values remain independent because their names differ.
## Binding, validation and form behavior

Native change updates the parent through InputBase.CurrentValue, preserving typed ValueChanged and EditContext behavior. The selected radio contributes its actual option value to native form submission; an unchecked radio contributes no form value.

The group subscribes to the active EditContext.OnValidationStateChanged event and removes that subscription when the context changes or the group is disposed. This makes each child rerender when validation changes, including transitions from valid to invalid that do not also change the selected value. When the group field has validation messages, each native option receives aria-invalid="true".

The component does not add a Required parameter or invent validation text. Consumers own the validation message and should associate it with the group using aria-describedby on RadioGroup.
## Layout, visual states and tokens

- Orientation.Horizontal preserves the existing horizontal option flow; Orientation.Vertical stacks options.
- ItemsLabelPosition.Before and After preserve the existing label placement contract.
- Native inputs expose a 24 × 24 CSS-pixel hit target; the visual indicator remains 16 × 16.
- Enabled, checked, hover, pressed and :focus-visible states are styled. Disabled and selected-disabled options are represented by native checked/disabled state.
- RTL uses logical CSS positioning and inherits the host dir value.
- Forced-colors styling uses system color keywords.
