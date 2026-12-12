# Bluent v3 Overflow — Issue #472 task Skill

> **Completed and merged into unreleased `bluent-v3` on 2026-12-12.** PR #625; merge commit `88dab1fbaa0549c7c54218d20d5b724766e0ba64`. Issue #472 is closed and Project #5 is Done. The existing 2.x consumer documentation remains authoritative for released packages.

## Sources of truth

1. [Canonical Overflow composition record](../../../docs/v3/components/overflow.md).
2. [Design/API contract](../../../docs/v3/design/OVERFLOW-DESIGN-AND-API-CONTRACT.md).
3. [Public API and asset inventory](../../../docs/v3/design/OVERFLOW-API-ASSET-INVENTORY.md).
4. [Issue #472](https://github.com/vrassouli/Bluent/issues/472).
5. [Evidence log](../../../docs/v3/quality/evidence/issue-472/README.md).
6. Owned Figma working file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page 0:1, editable boards 413:204, 413:236, 413:268.
7. Source: src/Bluent.UI/Components/OverflowComponent/, src/Bluent.UI/Components/OverflowItemComponentBase.cs, src/Bluent.UI/Interops/OverflowInterop.cs, src/Bluent.UI.Scripts/src/Overflow/Overflow.ts.
8. Existing consumers: /components/toolbars and /components/tablists.

## Non-negotiable API rules

- Bluent.UI.Components.Overflow remains a public abstract base, not a direct consumer-facing Razor element.
- Keep direct parameters ChildContent : RenderFragment? and Orientation : Orientation (default Horizontal).
- Preserve the public abstract OverflowItemComponentBase and support type Bluent.UI.Components.OverflowComponent.OverflowRenderContext.
- Do not invent direct Overflow size, appearance, shape, disabled, selection, events, callbacks, binding or keyboard parameters.
- Toolbar and TabList own their public APIs and item semantics. Do not move those contracts into the base.
- Popover owns dismissal/position/focus restoration; MenuList owns menu keyboard traversal; TabListKeyboardInterop owns panel-tab focus movement.
- Retain the single shared Popover/MenuList representation and managed Button trigger cascade. Do not add a second popup/focus/keyboard engine.

## Lifecycle rules

- Keep the host ResizeObserver and menu MutationObserver on the JS instance.
- Guard initialization when the DOM root/button/surface is not yet available.
- dispose() must be idempotent, disconnect both observers and clear retained DOM references.
- OverflowInterop.DisposeAsync() invokes JS dispose() before releasing the object reference and module.
- Keep JSDisconnectedException teardown handling and always release base Bluent resources.
- Never alter existing v2.x docs/assets in this task branch.

## Verification

Run the exact commands in the [Overflow evidence log](../../../docs/v3/quality/evidence/issue-472/README.md). A library build or source test is not runtime/browser evidence. Keep Project #5 in Review after the reviewable PR, delegated technical acceptance and exact-head evidence are ready; move it to Done only after the accepted PR is merged into bluent-v3 and the issue is closed.
