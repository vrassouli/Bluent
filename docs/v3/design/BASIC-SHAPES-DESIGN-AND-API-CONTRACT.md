# Basic Shapes — Design and API Contract (#489)

## Authoritative editable design
File: Bluent v3 Design System · Penpot ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.
Page 102: 98b14eb3-7de9-80c9-8009-19c7e0e0de71.
Boards: anatomy/API 98b14eb3-7de9-80c9-8009-19c7e1087a4d; geometry/states 98b14eb3-7de9-80c9-8009-19c7e3c09b8f; responsive/RTL/themes/accessibility 98b14eb3-7de9-80c9-8009-19c7e743491f.
Design artifact status: ENGINEERING DESIGN DRAFT (the Penpot page/boards remain editable proposals; no independent human designer sign-off or pixel-diff certification). Delegated AI design-to-code review for Issue #489 was accepted and integrated by PR #671 on 2026-12-15 (merge `ef2d92ea31eec46173d81ed0449a2bc65a46b12b`); Issue #489 is closed and Project #5 Status is `Done`.

## Scope and ownership
This issue owns only Circle, Line and Rect public primitive contract/design/demo/docs/tests. They are SVG models registered with a cascading DrawingCanvas.

- Primitive wrapper: geometry/style parameters, model creation, model parameter synchronization and model disposal.
- DrawingCanvas / Diagram (#488): coordinate space, SVG host, viewport transforms, drawing tools, pointer/keyboard dispatch, selection and command lifecycle.
- ElementHost (#488): focusable/named SVG group, accessible label, focus ring, selection visuals and model change subscription.
- Consumer: toolbar, property editor, persistence, domain validation and undo/redo controls.

No primitive-specific keyboard events, selection parameters, toolbar, theme or persistence API.

## Source-backed contract
| Component | Required parameters | Optional parameters | Model |
| --- | --- | --- | --- |
| Circle | Cx, Cy, R : double | StrokeWidth : double?, Fill/Stroke : string? | CircleElement |
| Line | X1, Y1, X2, Y2 : double | StrokeWidth : double?, Fill/Stroke : string? | LineElement |
| Rect | Width, Height : double | X, Y, Rx, Ry, StrokeWidth : double?, Fill/Stroke : string? | RectElement |

Preserve every existing public parameter name/type. No new public parameters or events. OnParametersSet updates the original owned model; Dispose removes it. EditorRequired is not runtime validation. Null Rect origin maps to zero for model bounds; browser SVG serialization remains native. No generic non-finite/negative geometry validator is introduced.

## Visual and interaction decisions
- Use restrained, low-chrome specimens; geometry is the subject and selection/focus belongs to the shared host.
- Pan/zoom and resize remain Canvas concerns. Resizing a host must not rewrite diagram-space coordinates.
- Fill, Stroke and StrokeWidth are explicit caller-provided SVG values; no automatic semantic color substitution or new tokens.
- Light/Dark consumer surfaces may use existing Bluent host tokens, while shape values are supplied explicitly by the application.
- Focus uses shared ElementHost focus treatment; forced colors use OS Highlight.
- RTL affects surrounding app layout only; circle centers, line endpoint order and rect origins do not mirror.

## Microsoft Fluent 2 relationship
These primitives are a distinct Bluent diagram capability, not a recreation of Fluent UI components. Fluent 2 contributes restrained host surfaces, typography hierarchy, token discipline, visible focus and system-color contrast principles. The upstream Fluent Web Community library remains read-only. No unsupported parity claim is made.