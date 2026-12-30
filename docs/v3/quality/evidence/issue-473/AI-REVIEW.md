# Toolbar #473 — delegated AI acceptance review

- Review mode: delegated AI technical, product/design and accessibility review.
- Branch: v3/issue-473-toolbar
- PR: https://github.com/vrassouli/Bluent/pull/628
- Issue: https://github.com/vrassouli/Bluent/issues/473
- Target: bluent-v3
- Review baseline includes the latest base commit 98372e2d1b92be1c0c4bc5ca9f638e9d4a57b3fd plus task branch changes. The exact final commit is the merge/fix commit recorded by the PR after this review update is pushed.
- References: Microsoft Fluent 2 Toolbar usage, WAI-ARIA APG Toolbar pattern/example, Bluent source/API/design contracts and owned Figma boards.

## Acceptance checklist

| Area | Result | Evidence |
|---|---|---|
| Public API stability | Pass | Existing Toolbar/ToolbarButton/ToolbarDivider/Overflow API inventoried; no new public API added. |
| Responsibility boundaries | Pass | Toolbar owns host role/orientation and roving focus; Button, Popover, MenuList and Overflow retain their owners. |
| Semantic structure | Pass | Named role=toolbar, orientation, semantic separator and native button/link semantics. |
| Keyboard model | Pass | One Tab stop, axis-specific arrows, RTL visual order, Home/End, wrap, native Enter/Space, normal Tab exit. |
| Focus ownership | Pass | Detached Dropdown/Overflow MenuList keeps focus; Toolbar does not redirect focus out of the popup. |
| Responsive behavior | Pass | Existing Overflow owns measurement; responsive relocation, More commands and focus repair tested in real browsers. |
| Styling/layout | Pass after fix | Public .bui-toolbar-button selector wired into horizontal/vertical layout rules; actual geometry tested. |
| Themes/RTL | Pass within stated evidence | Existing Button/theme tokens and logical CSS reused; RTL keyboard order exercised. |
| Figma design review | Accepted by delegated AI review | Three source-grounded editable design boards reviewed and marked AI REVIEWED · DESIGN ACCEPTED (DELEGATED). |
| Docs/Skills/migration/evidence | Pass | Component reference, design/API record, source inventory, Skill, migration M62 and evidence updated; DataGrid M63 and Overflow M61 preserved. |
| Release/test and browser matrix | Pass | Release build 0 warnings/errors; 596/596 suite; Toolbar 98/98; MenuList consumer 116/116. |
| Hosted CI | Pending final exact head | Must complete after push; previous-SHA green runs do not certify a later commit. |

## Findings and remediation

### F-01 — ToolbarButton selector mismatch (fixed)

Severity: Medium, user-visible layout defect.

The public component emits .bui-toolbar-button, but horizontal and vertical toolbar layout rules selected only .toolbar-button, a legacy item class. The current public ToolbarButton therefore did not receive the intended axis-specific sizing constraints. Added .bui-toolbar-button alongside the legacy selector in both axis rules, preserving compatibility. Added a real-browser geometry assertion against actual rendered element boxes. Visible vertical buttons now have equal widths within 1px in all four browser/runtime cells.

### F-02 — Migration ledger number collision after base advancement (fixed)

Severity: Low, documentation/traceability defect.

Concurrent changes had reused migration record M61. Reconciled the ledger without dropping either record: Overflow #472 = M61, Toolbar #473 = M62, DataGrid #474 = M63. Updated task Skills and project ledger references.

## Figma review

Owned editable Figma file: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc

- Anatomy/API — node 449:260, status text node 449:300.
- States/responsive — node 449:301, status text node 449:377.
- Keyboard/accessibility — node 449:378, status text node 449:410.

All three boards were read, visually inspected, compared to source/API behavior and updated to AI REVIEWED · DESIGN ACCEPTED (DELEGATED). No human designer signature is claimed. The boards document anatomy, supported state model and interaction boundaries; they are not a screenshot pixel-perfect reference.

## Hosted/local evidence

- Release build: 0 warnings / 0 errors.
- Full test suite: 596/596.
- Toolbar browser matrix: Chrome/Edge × WebAssembly/production InteractiveServer = 24/25/24/25, total 98/98. InteractiveServer SignalR handshake HTTP 101 in both engines.
- MenuList consumer compatibility: 29/29 in each of four Chrome/Edge × WASM/Server runs, 116/116 total.
- Docs contract: 0 findings; Skill contract: 7 files, 0 errors; Markdown links: 391 files; compiled public inventory: 66/66.
- Each browser run completed app/browser/profile cleanup successfully; no unexpected browser exceptions, app HTTP failures or network errors.

## Explicit limitations

Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output, native assistive-technology acceptance, screenshot pixel-diff certification and blanket WCAG certification were not performed and are not claimed. Browser emulation and accessibility-tree inspection are not substitutes for native OS/AT testing.

## Decision

**AI-performed review: ACCEPTED after remediation**, based on the source-grounded contract, owned design artifact review, local test/build results and retained browser evidence. Keep PR #628 open until exact-head hosted GitHub CI has completed successfully. Do not mark issue #473 Done until its reviewed PR is accepted and merged into bluent-v3.