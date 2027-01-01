# Card Footer — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## CardFooter

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.CardFooter
- Family: Card
- Demo route: /components/card-footers
- Consumer role: nested-child
- Parent component: Card
- Composition: CardFooter is a Card footer slot.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Rendering and composition

- The root is one plain div.card-footer with the computed id, combined class, supplied style and unmatched attributes.
- ChildContent is rendered as supplied. Null or an empty fragment leaves an empty wrapper; no placeholder, separator, default action, minimum height or empty-state message is synthesized.
- The wrapper does not create a role, tab stop, aria widget state, callback, pointer handler, keyboard handler or focus manager.
- Child Buttons, Links and other caller content keep their own native Blazor/HTML semantics, accessible names, keyboard behavior, disabled state and focus-visible styling.
- CardFooter does not re-order descendants for RTL. Source/DOM order remains the keyboard order.

### Parent Card owns layout and appearance

The existing parent selector .bui-card > .card-footer supplies the current layout:

| CSS property | Existing value | Ownership |
| --- | --- | --- |
| display | flex | Footer layout |
| min-inline-size | 0 | Allows the slot to shrink inside the parent |
| flex-shrink | 0 | Prevents the footer row itself from collapsing |
| flex-direction | row | Logical row layout; browser direction determines inline direction |
| flex-wrap | wrap | Child controls may reflow onto additional lines |
| gap | 12px | Inter-child spacing |

No new footer-specific CSS file, variable, token, breakpoint or public layout parameter is required. The outer spacing between Card slots continues to come from the Card parent's gap/padding size (Small 8px, Medium 12px, Large 16px). CardFooter does not create a background, border, elevation, separator, padding or transition of its own.

CardAppearance remains Filled, FilledAlternative, Outline or Subtle, and CardSize remains Small, Medium or Large; those are parent values, not footer variants. Card and its theme tokens own light/dark/brand surface treatment, reduced motion, forced-colors treatment, and root-level interaction states.
## Semantic and keyboard boundary

| Parent composition | Parent root | Footer behavior |
| --- | --- | --- |
| Static / composite | div[role=group] | Independent native footer controls are allowed. |
| Whole-card action | div[role=button][tabindex=0] | Do not nest an independently interactive footer descendant. |
| Selectable Card | div[role=checkbox][tabindex=0] with aria-checked | Do not nest an independently interactive footer descendant. |
| Linked Card | Native a[href] | Do not nest another interactive control in the link. |

Use a static/composite Card when the footer contains its own Buttons or Links. Never place nested interactive descendants in an active whole-card action, selectable Card or linked Card. The parent Card contract owns those semantics and keyboard interactions. Child control Tab order follows DOM order, including in RTL: only logical visual placement changes.

CardFooter itself is not an action and is never a keyboard stop. A Tooltip inherited from the common base does not grant the wrapper independent focusability; tooltip discovery must follow the actual parent or child focus model.
## Fluent 2 mapping

CardFooter follows the compositional Card pattern: actions remain in a footer region of the parent surface, spacing is consistent, and native controls retain clear independent names and focus feedback. The implementation preserves Bluent's existing Blazor RenderFragment surface rather than importing React-only props or inventing a second Card layout system. Fluent 2 usage reference: Card.
