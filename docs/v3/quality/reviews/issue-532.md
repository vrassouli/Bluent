# Issue #532 — AI technical/design review record

> AI technical/design review and local acceptance are complete for the current task head. Exact-head hosted PR CI and merge remain separate workflow gates.

## Scope reviewed

- Issue #532 Subtitle public child component in Bluent.UI.Charts.
- Owned Penpot Page 122 / Board 0d7c2902-eb0f-8016-8009-1dc12fbf2029.
- Direct API, plugin registration/update/disposal, Chart.js serialization and Fluent theme mapping.
- Main Charts demo, Dark theme specimen and Persian RTL specimen.
- Focused ChartSubtitleRenderSemanticsTests.

## Decisions and findings

| Severity | Finding / decision | Disposition |
| --- | --- | --- |
| Medium | Subtitle inherited the primary chart foreground in the shared Title/Subtitle theme loop, so its visual hierarchy did not match the supporting-text role. | Fixed: subtitle uses the existing Fluent secondary foreground role; Title remains primary; explicit plugin options override defaults. |
| Medium | Dispose unconditionally dereferenced a field initialized with default!; failed/early initialization or repeated dispose could attempt to unregister an unregistered plugin. | Fixed: nullable plugin reference, null-safe removal, reference clearing and idempotent disposal. |
| Informational | The historical #411 finding belongs to Legend/Tooltip; Subtitle already updates plugin values in OnParametersSet. | Confirmed; preserve in-place update path and cover it with direct regression tests. |
| Informational | Chart.js TitleOptions used by the subtitle plugin does not expose independent RTL/text-direction options. | No unsupported options added; parent canvas direction remains authoritative. |
| Informational | Subtitle text is painted into canvas, not emitted as an independent accessible DOM heading. | Preserved parent Chart accessibility/focus/keyboard/live-region ownership; no independent role or tab stop added. |

## Verification completed

- Focused Release tests ChartSubtitleRenderSemanticsTests: 10 passed, 0 failed, 0 skipped.
- Chart family regression group (Subtitle, parent Chart contract/render and Legend): 33 passed, 0 failed.
- Full Release solution build: 0 warnings, 0 errors.
- Full Release solution tests: 950 passed, 0 failed, 0 skipped.
- Charts library, Demo.Pages and production SSR fixture Release builds: 0 warnings, 0 errors.
- Chart production TypeScript build succeeded; npm audit reports 0 vulnerabilities.
- v3 docs contract: 0 findings; Skill contract: 0 errors; Markdown link checker: 590 files, no broken local links.
- Production InteractiveServer / Edge 159 CDP runtime: 10/10 assertions passed with a real SignalR circuit. Verified live hide/show and text updates redraw the canvas, initial canvas accessibility/focus/keyboard contract, six-row semantic table, no duplicate Subtitle DOM content, and no console/exception/HTTP errors. Report and screenshots are retained under docs/v3/quality/evidence/issue-532/runtime/.
- The exact commands and evidence artifact names are listed in the issue evidence README.

## Remaining workflow gates

- Exact-head hosted PR CI.
- Final branch diff/design parity review after hosted CI completes.
- Merge acceptance into bluent-v3; Issue and Project Status must not be marked Done before merge.

## Review limitations

This is an AI-performed technical/design review under delegated implementation, not human reviewer or designer approval. The Subtitle-specific production InteractiveServer path is covered. Browser-emulated Forced Colors/Reduced Motion, native Windows Contrast Themes, spoken assistive-technology acceptance and pixel-diff certification are not claimed unless separately executed and recorded. Chart-wide responsive/direction behavior remains parent Chart ownership.

## Review limitations

This is an AI-performed technical/design review under delegated implementation. It is not a human reviewer approval. Native Windows Contrast Themes, spoken assistive-technology acceptance and pixel-diff certification are not claimed unless later executed and recorded separately.