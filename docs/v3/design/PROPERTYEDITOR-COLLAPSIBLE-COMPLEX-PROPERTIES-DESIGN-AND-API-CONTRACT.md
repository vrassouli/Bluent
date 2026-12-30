# PropertyEditor — Collapsible Complex Property Groups

> **Bluent v3 · Issue #736 · design/API contract · unreleased**

## Design source and review

- Penpot file: **Bluent v3 Design System**.
- Page: **93 · PropertyEditor anatomy, interactions & accessibility · #483 · DRAFT** (`051a1ecc-751a-80d6-8009-1726412a584a`).
- Issue board: **#736 · PropertyEditor · Collapsible Complex Property Groups · AI REVIEWED DRAFT** (`7a328fe9-730b-808a-8009-20765951a976`).
- The editable board presents the nullable/empty state, a collapsed non-null group, an expanded nested object with representative fields, an independently collapsed nested group, and the behavior/ownership contract.
- Delegated AI design review checks that Create/Clear remain separate sibling actions, the object label is primary, type metadata is secondary, the nested component subtree is deferred, and root command/read-only ownership is preserved. This is not a human designer sign-off or pixel-diff certification.

## Problem

`ComplexTypeEditor` currently renders the nested `PropertyEditor` for every non-null complex property inline. Rendering is recursive, so a model with many complex properties or a deep object graph creates a tall page and a large component/render tree before the user chooses which object to inspect.

## User experience

| Value state | Header/action | Detail content |
| --- | --- | --- |
| `null` | Existing property label and Create button when constructible/editable | Existing `No value is set.` status; no disclosure and no nested editor |
| Non-null, collapsed | Native disclosure button shows the property display name; type is secondary metadata; Clear remains a separate sibling action when allowed | Empty/unmounted panel; no nested PropertyEditor subtree |
| Non-null, expanded | Same disclosure and sibling Clear action; disclosure can collapse again | Existing nested PropertyEditor, preserving its property mapping and editing semantics |
| Read-only | Disclosure remains navigable; Create/Clear are omitted | On expansion, nested editor inherits read-only state and renders read-only values |

Newly created values open immediately so the user can edit them. Existing non-null values start collapsed. Clearing a value returns to the current null state.

## Implementation contract

- Keep the implementation inside `ComplexTypeEditor`; do not add a public `PropertyEditor` parameter or create a separate editing pipeline.
- Use the existing `Accordion` and `AccordionPanel` primitives. Set `HeaderAction="AccordionHeaderAction.Toggle"` so the same native button opens and closes the panel. Set `Multiple` to avoid one landmark region per complex property.
- Use `AccordionPanel.DeferredLoading=true`; the nested editor exists only when that group is expanded. Collapse disposes the nested component subtree; reopening constructs it again. Component-local transient state under the nested editor is not guaranteed to survive collapse.
- Each `ComplexTypeEditor` owns one disclosure. This makes sibling and nested complex properties independent without a shared global expanded-state collection or generated cross-property identifiers.
- The header's primary text is `Property.GetDisplayName()` (humanized consistently with the current component). Runtime CLR type is optional secondary metadata only; do not make a type name replace the property label.
- Put Clear in the panel's `HeaderAction` fragment, outside the disclosure button. In the null state, keep Create beside the label in the existing row. Preserve public-setter, nullability/constructibility and `IsReadOnly` checks.
- On Create, record the new object with `Editor.SetPropertyValue`, call the existing `ValueUpdated` callback, and expand the new group. On Clear, record `null` through the same command path, call `ValueUpdated`, and reset disclosure state.
- Keep the nested `CascadingValue` named `PropertyEditorReadOnly`, the nested `PropertyEditor` `ValueUpdated` callback, and `CommandManager="@Editor.CommandManager"`. The root `PropertyEditor` remains the only owner of the command-manager event subscription.
- Keyboard, focus restoration, `aria-expanded`, `aria-controls`, button semantics and reduced-motion behavior come from the existing AccordionPanel implementation. Do not duplicate those handlers or create a new JS behavior.
- Use existing semantic theme roles and logical CSS properties. The collapsed header/actions must wrap at narrow widths and remain legible in RTL and forced-colors.

## Non-goals

- No public API change, new theme token, JS interop, external state store or new keyboard model.
- No virtualization/paging or promise that the number of top-level reflected properties is bounded.
- No change to complex value creation rules, setter eligibility, validation, persistence or custom-editor/type-registry precedence.
- No change to collection disclosure behavior in #654; collection items continue to use their existing AccordionPanel lifecycle.

## Implementation status (2026-12-20)

The behavior above is implemented in `ComplexTypeEditor` using `AccordionHeaderAction.Toggle` and `AccordionPanel.DeferredLoading=true`. Clear remains in the sibling HeaderAction slot; Create immediately opens a newly instantiated nullable object. Existing root CommandManager and read-only cascade remain the only editing/permission owners. The shared demo has three non-null complex groups, one nullable group, nested Contact/Tax groups, a read-only audit group, RTL sample and root command-history actions.

Browser verification: Chrome WebAssembly 24/24, Edge WebAssembly 24/24, Chrome Production InteractiveServer 24/24. Reports and screenshots: `docs/v3/quality/evidence/issue-736/browser/`. In Server mode the broader compatibility shell is wider than narrow viewports due to unrelated layout content, but the PropertyEditor root and its own disclosure/action rows are overflow-free.

## Acceptance and verification matrix

- Null property: current label/status preserved; Create visibility obeys setter/constructor/read-only rules; no Accordion is rendered.
- Non-null property: starts collapsed; useful label and secondary type appear; Clear remains outside the disclosure button.
- Deferred lifecycle: no nested editor/input descendants while collapsed; expand mounts; collapse disposes; reopen remounts.
- Independent state: opening one sibling or a nested complex property does not open or close unrelated properties.
- Mutation/history: Create, Clear, nested edits, Undo and Redo use the same root `CommandManager` and existing `ValueUpdated` callbacks.
- Read-only: disclosure remains operable; Create/Clear are absent; expanded descendants are read-only.
- Accessibility/layout: native Enter/Space activation, `aria-expanded`/`aria-controls`, focus return on collapse, RTL, 390px/320px widths, forced-colors CSS and no overflow.
- Demo: a wide/deep complex model with multiple siblings, nested objects, a nullable object and a read-only complex property; Undo/Redo visible beside the model.
- Regression: collection render/identity/command tests, full solution Release build and test suite, docs/Skill/Markdown contracts, real browser probes on the demo route.

## Source/API boundaries

The public PropertyEditor contract remains the six existing parameters and its current command helper methods. The rendering path remains `PropertyEditorItem` → `ComplexTypeEditor` → nested `PropertyEditor`. `ComplexTypeEditor` continues to use reflection metadata and `PropertyEditor.SetPropertyValue`; no new public member is introduced.
