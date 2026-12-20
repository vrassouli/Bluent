# Issue #538 — delegated AI review record

> AI-performed review under maintainer delegation, not human designer signature, third-party approval or pixel-diff certification. Review remains in progress.

## Scope
Rect public API/model, RectElement geometry, shared ElementSelection resize origin, selection/hit-testing/accessibility ownership, Basic Shapes demo, 2.x/v3 boundary and owned Penpot Page 134.

## Findings
### Fixed — first pointer movement discarded during resize (High)
ElementSelection previously initialized _startPoint on the first PointerMove. This made the first displacement part of the new origin and caused resize to lag by exactly that initial delta. The fix captures diagram-space origin during HandlePointUpdaterSelect (pointer-down), correcting all IHasUpdatablePoints without Rect-specific logic.

### Verified — API and lifecycle
Rect retains exactly nine direct parameters; Width/Height EditorRequired. It requires DrawingCanvas, creates one RectElement, synchronizes it in-place and removes it on dispose. No public API added.

### Verified — geometry and ownership
RectElement exposes four corners and inclusive rectangular bounds. Corner updates preserve opposite anchors, keep positive dimensions and guard axes independently. DrawingCanvas owns hit-testing/selection/keyboard; ElementHost owns focusable SVG group semantics, accessible naming and focus. Rect is presentational.

### Design remains open
Penpot Page 134 has three editable boards. Geometry/resize is readable. Anatomy board has duplicate caption; lower accessibility-board cards need spacing cleanup. Boards remain DRAFT.

## Verification
Focused RectResizeInteractionTests 7/7 passed. git diff --check passed at the focused source/test checkpoint. Remaining local builds/tests, live-browser, design cleanup and exact-head hosted CI are tracked in issue-538 evidence.

No native OS Contrast Themes or spoken screen-reader session has been performed. No human design approval, independent third-party PR approval or pixel-diff certification is claimed. Keep #538 In progress until remaining gates complete.
### Production InteractiveServer — verified in Edge and Chrome

On 2026-12-20, the dedicated Rect CDP probe against the production-published InteractiveServer route passed 13/13 in Edge and 13/13 in Chrome. Both runs verified the named focusable group, Enter selection and four handles, first-pointer-move inclusion (+12 width / +8 height), fixed opposite corner, live Rect width parameter update, RTL invariance and zero horizontal overflow at 390px/320px. Both reports recorded zero runtime exceptions and zero failed network requests. Exact JSON/PNG evidence and reproducible runners are retained under docs/v3/quality/evidence/issue-538/runtime/.

### Remaining design/CI findings

Penpot Page 134 is still DRAFT with two known layout defects (duplicate caption on Board 1, spacing on Board 3). Penpot connectivity was lost; Figma fallback was attempted against the owned Bluent v3 file but account tool limits prevented metadata inspection and no Figma edit occurred. Exact-head hosted CI reports no checks yet for the draft PR. Native OS Contrast Themes and spoken screen-reader sessions remain unperformed. These are residual acceptance gates; issue stays In progress.
