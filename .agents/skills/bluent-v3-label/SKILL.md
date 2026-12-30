# Bluent v3 Label — merged implementation reference

PR #560 is merged into bluent-v3; Issue #430 is closed and Project #5 is Done. Use this Skill for the integrated, unreleased v3 Label only; Penpot pages 48–49 are AI REVIEWED · V3 PROPOSAL following delegated review on 2026-12-21. This is not human designer sign-off, blanket token-consumption approval or native spoken AT acceptance. #418 D1 primary/disabled aliases are merged and consumed with fallbacks; the Label-only required-marker alias remains outside the public bridge.

## Retrieval order

1. [Canonical v3 Label reference](../../../docs/v3/components/label.md) for the current source-backed API, token roles, semantics and evidence boundaries.
2. [Component router](../bluent-v3/COMPONENT-ROUTER.md) and [v3 issue workflow](../../../docs/v3/ISSUE-WORKFLOW.md) for owner/status/branch decisions.
3. [Source-owned design references](../../../docs/v3/design/BLUENT-V3-PENPOT.md) plus Label page 48/49 in the Bluent v3 Design System Penpot file.
4. Actual source: `src/Bluent.UI/Components/LabelComponent/`, `src/Bluent.UI/Components/PopoverComponent/`, and `src/Bluent.UI.Scripts/src/Popover/Popover.ts`.
5. `src/Bluent.UI.Demo.Pages/Pages/Components/Labels.razor` and the repeatable Label/Popover contracts under `scripts/quality/`.

## Non-negotiable Label contract

- Preserve the native `<label>` as the association target. `ForExpression.GetMemberName()` supplies the default `for`; the expression display name is used only when `Text` is absent. Preserve unmatched attributes and generated `Id`/`Class`/`Style` precedence.
- With no `Info`, keep the original native Label markup path. With `Info`, render the action Button as a **sibling** of the native `<label>`, not inside it.
- `InfoButtonAriaLabel` overrides a localized default name composed from the visible label plus “more information”. No empty-name icon-only Info action.
- Required and Disabled are visual Label states only. The marker is `aria-hidden`; the associated input owns native required, validation and disabled semantics.
- The #418 branch-local opt-in bridge emits `--bui-v3-text-primary` and `--bui-v3-text-disabled` inside `[data-bui-v3-tokens]`; use them only within that explicit scope and retain the canonical source fallbacks. `--bui-v3-text-danger-accessible` is **not** emitted by the first-wave bridge: keep the required marker on its existing approved red source fallback until the separate decorative-marker semantic decision is accepted. Reuse global typography/spacing; do not create `component.label.*` tokens.
- When `Info` is rendered, set `AccessibleTriggerState="true"` on the owning Popover. Popover owns `aria-expanded` / `aria-controls` and reconciles them across open/close; Label does not author competing trigger ARIA attributes. Keep Escape/focus restoration, outside dismissal and focus-leave cleanup in the shared Popover owner. Do not add an independent Label document keyboard listener or a focus trap.
- Keep English and `fa-IR` resource strings in sync; maintain logical CSS for RTL.

## Regression checks

```powershell
python scripts/quality/check_v3_label_contract.py
python -m unittest discover -s scripts/quality -p 'test_v3_label_contract.py' -v
python scripts/quality/check_v3_popover_js_bundle.py
python -m unittest discover -s scripts/quality -p 'test_v3_popover_js_bundle.py' -v
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build
```

Rebuild TypeScript ESM/global bundles from `src/Bluent.UI.Scripts` and synchronize the tracked `src/Bluent.UI/wwwroot/bluent.ui*.js*` assets. Rebuild Sass with the pinned `sass@1.93.2`, then rebuild `Bluent.UI` so the minified published component CSS follows the SCSS. Never edit generated bundles/minified CSS as the source of truth.

## Evidence and maturity

Source/contract/unit/build evidence is not a substitute for real Chrome/Edge WebAssembly/InteractiveServer tests, responsive/RTL/Light/Dark runtime probes, computed accessibility-tree checks, native Windows Contrast Themes or spoken screen-reader acceptance. Record exact commit/browser/render mode for every runtime result; do not infer any unrun evidence. The #418 foundation is complete. Label consumes the merged D1 primary/disabled aliases with source fallbacks; its required-marker role is intentionally separate from the public bridge. Native OS/AT and exhaustive visual evidence remain unverified.
