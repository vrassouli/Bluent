# Rect — design and API contract (#538)

> AI-reviewed design decision in the owned Bluent v3 Penpot file. Page 134 and all three boards are marked AI REVIEWED · DESIGN ACCEPTED after delegated AI design review on 2026-12-20. This is not human designer sign-off or pixel-diff certification.

File: Bluent v3 Design System (b64f6665-c9ab-80b5-8008-c4ac99d9d000), Page 134 (b771bf23-01dd-805a-8009-1fbbd52eca5f), titled AI REVIEWED · DESIGN ACCEPTED. Anatomy/API board b771bf23-01dd-805a-8009-1fbbd558f7b2; geometry/resize board b771bf23-01dd-805a-8009-1fbc33d79b58; accessibility/RTL/theme board b771bf23-01dd-805a-8009-1fbc3627e86a. All three board names, visible titles and status badges are synchronized to AI REVIEWED · DESIGN ACCEPTED. The delegated AI visual review and final exports are recorded below; this is not a human designer signature or pixel-diff certification.

## Design decision
Rect is a diagram geometry primitive, not a general business-app control. Fluent 2 has no direct diagram model primitive equivalent. Preserve the existing SVG representation and use shared canvas selection outline and four corner handles. Shared host owns focus, accessible naming, keyboard and system contrast. No Rect-specific state machine, transition, focus target or interaction surface.

## Exact API
Preserve X double? null; Y double? null; Width double EditorRequired; Height double EditorRequired; Rx double? null; Ry double? null; StrokeWidth double? null; Fill string? null; Stroke string? null. Do not add any public parameter, event, callback, role, tabindex, ARIA state, focus manager, token, CSS, JS, service or package dependency. EditorRequired is not runtime validation. Null X/Y produce zero-origin model bounds. Consumer owns domain validation.

## Interaction contract
Rect uses RectElement.Boundary.Contains for inclusive boundary hit testing; do not copy Line's scale-aware segment tolerance. RectElement exposes TopLeft, TopRight, BottomLeft and BottomRight. Resize preserves the opposite corner and guards dimensions independently. ElementSelection captures Canvas.ScreenToDiagram(e.ToClientPoint()) at pointer-down, computes subsequent deltas from that original point, commits via PointUpdateCommand on pointer-up and rolls back on cancel/leave. This shared fix applies to all IHasUpdatablePoints models.

## Accessibility and adaptation
ElementHost owns the named focusable SVG role=group, accessible label, focus ring and selection visuals. DrawingCanvas owns canvas name and key dispatch. Rect adds no DOM tab stop or ARIA label. Shared localization includes English/fa-IR. RTL does not reverse geometry. Consumer fill/stroke remain caller-owned for Light/Dark. Forced-colors focus uses system Highlight. Reflow changes viewport, not model coordinates. Rect adds no motion.

## Acceptance
Before Review: focused and full build/test, canonical docs/Skill/migration/demo, live Chrome/Edge WebAssembly and production InteractiveServer behavior, narrow and desktop viewport, Persian RTL, Light/Dark, keyboard/focus and disposal, clean Penpot layout/parity review and exact-head CI. Native OS Contrast Themes and spoken AT must not be claimed unless run.
## Production browser evidence

The retained Rect-specific production-published InteractiveServer probe passed 13/13 in Edge and 13/13 in Chrome. It verifies accessible host/keyboard selection, four handles, initial drag delta, opposite-corner preservation, dynamic parameter updates, RTL, and no horizontal overflow at 320px/390px. Zero runtime exceptions and network failures were recorded for both engines. Detailed reports and screenshots are under docs/v3/quality/evidence/issue-538/runtime/; reproducible runners are documented in the task Skill.

Penpot Page 134 and all three boards are AI REVIEWED · DESIGN ACCEPTED after delegated design review. All three were re-exported after layout cleanup; the RTL text serialization issue was fixed by recreating the two stale text nodes. Exact-head hosted CI completed successfully on the prior code/evidence head; the documentation-only final commit is revalidated separately. Native OS Contrast Themes and spoken AT remain unperformed and are not claimed.

## Final Penpot visual inspection — 2026-12-20

All three boards on Page 134 were exported from the owned Bluent v3 Design System file and inspected:
- Anatomy/API: nine parameter inventory is legible, SVG host anatomy is clearly separated from the public API, and only one ElementHost caption is present.
- Geometry/resize: selection outline, all four corner handles, opposite-anchor guidance, zero-crossing guard and hit-testing ownership are legible.
- Accessibility/RTL/themes/responsive: the RTL heading and description were recreated as new Penpot Text shapes after the original Text nodes continued serializing stale characters; the stale nodes were removed after SVG verification. The final export shows clean non-overlapping title/description text for RTL, Theme and Responsive cards.

The page name, all three board names, visible titles and status badges are synchronized to AI REVIEWED · DESIGN ACCEPTED. This decision records delegated AI design review, not independent human designer approval or pixel-diff certification.