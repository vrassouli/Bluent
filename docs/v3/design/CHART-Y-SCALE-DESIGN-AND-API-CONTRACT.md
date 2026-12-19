# YScale — design and API contract (Issue #536)

> Editable engineering design proposal for unreleased Bluent v3. This is an AI-authored design review, not human designer sign-off or pixel-diff certification.

## Authoritative design artifact

- Owned file: **Bluent v3 Design System** (Penpot)
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 129 · YScale vertical axis contract · #536
- Page ID: `e930738c-cbbf-8074-8009-1ef234a36f22`
- Board A — `#536 · YScale vertical axis behavior, API & accessibility`: `e930738c-cbbf-8074-8009-1ef245231d9f`
- Board B — `#536 · Numeric YScale & RTL direction states`: `e930738c-cbbf-8074-8009-1ef2bb25b19b`
- [Open the editable YScale design page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=e930738c-cbbf-8074-8009-1ef234a36f22)

The page contains two editable boards: the shared vertical-axis anatomy/public API/ownership state matrix and a numeric Scatter/RTL boundary example. The connected Penpot file was verified as the owned Bluent v3 Design System before writing. The imported Microsoft Fluent 2 community library is reference-only and was not modified.

## Design decisions

1. YScale remains a configuration-only child of Chart, not a standalone visual component. The parent renders the axis in its Chart.js canvas.
2. The only inherited consumer parameters remain `Display : bool = true` and `Text : string? = null`; Chart remains the required cascading parent.
3. The Chart.js scale key is exactly `y`. One vertical axis child per Chart is allowed; one XScale and one YScale can coexist.
4. A non-empty Text is the vertical axis title. Null/empty omits the title; changing or restoring it updates the existing configuration object in place.
5. Numeric Y values map to the vertical axis, with larger values nearer the top. RTL must not reverse numeric direction or reorder the original Scatter point sequence.
6. Chart owns canvas semantics, naming, keyboard navigation/focus, announcements, data alternatives, theme, RTL direction and responsive sizing. YScale creates no DOM, focus stop, ARIA widget state or independent accessibility contract.
7. No new axis formatter, range, min/max, reverse, tick, step, orientation, event, callback, CSS, JS or token API is introduced.

## Design-to-implementation mapping

| Penpot element | Implementation/verification |
| --- | --- |
| Vertical bar chart and Y tick labels | Chart.js `options.scales.y`, verified by the production probes. |
| Rotated Y title | Existing `ChartScale.Title`; YScale supplies inherited `Text`. |
| Display and optional-title states | In-place updates, null/empty omission and title restoration tests/probes. |
| Numeric Scatter plot | `ScatterData<TX,TY>`; original Y observation sequence and pixel mapping assertions. |
| RTL specimen | Persian RTL fixtures; numeric domain and point order remain unchanged. |
| Accessibility/ownership panel | HtmlRenderer no-node/no-focus test and parent Chart keyboard/ARIA browser assertions. |

## Fluent 2 and Bluent extension review

The design uses Fluent 2 semantic color roles for chart surfaces, gridlines, primary/secondary series and descriptive typography, while preserving Bluent's Chart.js-specific axis capability. It does not create an independent Fluent component surface or introduce unsupported Fluent React props. Light/Dark, Forced Colors, Reduced Motion, focus and responsive behavior remain Chart-level concerns; the child contributes no extra state or motion.

## Acceptance notes

The design is editable and linked to this issue and implementation. Both boards were exported and visually inspected after editing. Engineering review can verify API and rendering parity; no independent designer approval, native OS contrast-theme acceptance, spoken screen-reader run or pixel-diff certification is implied.
