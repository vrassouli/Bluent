# Blazor InputBase binding contract

Bluent input and field components that inherit Microsoft.AspNetCore.Components.Forms.InputBase<TValue> expose the standard Blazor field binding contract.

## Inherited parameters

| Parameter | Type | Purpose |
|---|---|---|
| Value | TValue | Current field value |
| ValueChanged | EventCallback<TValue> | Two-way binding callback |
| ValueExpression | Expression<Func<TValue>> | Field identity for EditContext and validation |

Use @bind-Value for ordinary two-way binding. Use Value, ValueChanged and ValueExpression explicitly only when a custom binding workflow requires it. The exact TValue for each component is recorded in manifest.json.

## EditForm and validation

- Place the field inside EditForm when using EditContext-based validation.
- EditContext is a cascading framework context supplied by EditForm; it is not a consumer-settable component parameter.
- Keep DataAnnotationsValidator/ValidationMessage or the chosen Blazor validation components in the form. A field's binding does not itself create validation rules.
- Do not invent a separate ValueChanged event when the component already exposes the inherited EventCallback<TValue>.
- The concrete component reference remains authoritative for additional Bluent-specific parameters, parsing, culture, keyboard behavior and rendering.

## Components inheriting InputBase<TValue>

The exact component list and resolved TValue types are recorded in manifest.json and the inherited parameter tables.
