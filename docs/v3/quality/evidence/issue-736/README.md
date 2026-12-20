# Issue #736 — Collapsible Complex Property Groups

> **Bluent v3 | PropertyEditor | browser and implementation evidence | 2026-12-20**

## Design source

- Editable source: **Bluent v3 Design System**, Page 93.
- Issue board: **#736 · PropertyEditor · Collapsible Complex Property Groups · AI REVIEWED DRAFT** (`7a328fe9-730b-808a-8009-20765951a976`).
- The board includes the null/Create state, a collapsed object with a persistent Clear action, an expanded nested object, an independently collapsed nested Contact group, and the behavior/ownership rules.
- This is an AI-authored engineering proposal in DRAFT. It is not a human designer sign-off or pixel-diff certification.

## Implemented behavior

- Every non-null complex property is an independent `AccordionPanel` disclosure using `AccordionHeaderAction.Toggle`.
- `DeferredLoading=true` ensures the nested PropertyEditor subtree is created only while the group is expanded and is disposed on collapse. Reopening recreates component-local transient state while the object model is retained.
- Property display name is the primary header label; CLR type metadata is secondary.
- Clear is rendered in the sibling HeaderAction slot and remains available while collapsed. A null value retains the Create/status row; Create opens the new object immediately.
- Existing root `CommandManager`, `SetPropertyValue`, `ValueUpdated`/`PropertyUpdated`, and `PropertyEditorReadOnly` cascade are preserved. No public PropertyEditor parameter or JS behavior was added.
- A dedicated QA SSR route reuses the same shared PropertyEditors showcase under Production InteractiveServer; it does not duplicate the component implementation.

## Automated and browser verification

Focused PropertyEditor renderer, Accordion renderer, collection identity and collection command/history suites: **46/46 passed**.

Real Chromium/CDP browser probes, 24 assertions each:

| Browser / render mode | Result | Coverage |
| --- | ---: | --- |
| Chrome · Debug WebAssembly | **24/24 PASS** | Disclosure lifecycle, nested groups, actions, root command helper, Undo/Redo, read-only, RTL, 390px/320px, forced-colors, no JS/HTTP errors |
| Edge · Debug WebAssembly | **24/24 PASS** | Same 24 assertions |
| Chrome · Production InteractiveServer | **24/24 PASS** | Same 24 assertions against the exact shared showcase in a live server circuit |

The probes verify that collapsed panels contain zero nested PropertyEditor instances/form controls, expansion mounts the subtree, collapse removes it, keyboard Space/Enter toggles disclosure, Clear works while collapsed, Create opens immediately, nested object edits use the root-owned command history, Undo/Redo restore values, and read-only descendants remain non-editable.

Machine-readable reports and screenshots are stored in `browser/` beside this README:

- `chrome-webassembly-report.json`, `edge-webassembly-report.json`, `chrome-server-report.json`
- `chrome-webassembly-*.png`, `edge-webassembly-*.png`, `chrome-server-*.png`

### Responsive/host note

The WebAssembly demo verified both the document and the Complex Property component at CSS viewport widths 390px and 320px with no horizontal overflow. The Production InteractiveServer QA route is hosted inside the broader compatibility layout; that wrapper has unrelated content with a global document width greater than 390px/320px. The test therefore asserts the actual PropertyEditor root and its disclosure/action header widths in Server mode. Those component-level widths have no internal overflow at either viewport.

Forced-colors coverage is browser-emulated and verifies a visible system-colored boundary. Native Windows Contrast Themes and spoken screen-reader testing were not performed.

## Build and static checks

- Full Release build of `Bluent.sln` with warnings as errors: **0 warnings / 0 errors**.
- Sass compilation: passed. Existing Dart Sass deprecation notices originate in the repository's existing `@import`/Bootstrap Sass chain; no Sass error was emitted.
- Full Release solution suite: **1,097 passed, 0 failed, 0 skipped**.
- v3 docs contract: **0 findings**; v3 Skill contract: **8 reviewed files, 0 errors**; Markdown link validation: **676 files**; `git diff --check`: passed.

## Review limitations

- The Penpot board remains an AI-authored DRAFT engineering proposal pending human design/maintainer review.
- No independent pixel-diff review, native Windows Contrast Themes run, or spoken screen-reader session is claimed.
- This enhancement defers complex object subtrees, but does not virtualize top-level reflected properties or collection rows.