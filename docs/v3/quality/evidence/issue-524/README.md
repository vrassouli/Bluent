# ListItem #524 validation evidence

## Scope and source

- Task branch: `v3/issue-524-listitem`, based on and targeting `bluent-v3`.
- Owned Penpot design: **Bluent v3 Design System**, Page 115 (`9496bca2-43d8-8054-8009-1b4ad16c4677`). Editable boards: anatomy/API/semantics (`9496bca2-43d8-8054-8009-1b4afedc2319`), size/appearance/state matrix (`9496bca2-43d8-8054-8009-1b4b6c814977`), keyboard/ARIA/RTL (`9496bca2-43d8-8054-8009-1b4b7051c635`).
- Design review: all three editable Penpot boards are marked **AI REVIEWED - DESIGN ACCEPTED (DELEGATED)** after visual inspection and source/runtime parity review; no independent human designer sign-off or pixel-diff certification is claimed.
- Public additions: `ListItemSize` (`Small`, `Medium`, `Large`) and `ListItemAppearance` (`Standard`, `Subtle`, `Outlined`). Defaults are Medium (40px) and Standard. Disabled remains the native unmatched HTML boolean attribute.

## Automated verification

- Focused `ListItemRenderSemanticsTests`: 15/15 passed.
- Full Bluent.sln Release build: 0 warnings, 0 errors.
- Full Bluent.sln Release tests: 872/872 passed.
- Bluent.UI and Demo.Pages Release builds: 0 warnings, 0 errors.
- SCSS compilation passed. Dart Sass reports existing upstream `@import`, Bootstrap and global-function deprecations; no compilation errors.
- v3 docs contract, Skill contract, Markdown link validation and `git diff --check` passed.

- Compiled CLR contract: 140 component types, 863 declared properties and 204 methods; #524 adds exactly the two reviewed ListItem presentation properties. The compiled-contract Python regression suite passes 32/32.

## Real browser matrix

| Browser | Hosting | Assertions | Result |
| --- | --- | ---: | --- |
| Chrome | WebAssembly | 27/27 | Pass |
| Chrome | production InteractiveServer | 27/27 | Pass |
| Edge | WebAssembly | 27/27 | Pass |
| Edge | production InteractiveServer | 27/27 | Pass |

Total: **108/108 assertions passed**. Each cell checks hydration, accessible listbox naming, roving Tab stops, native list/navigation semantics, callback activation, keyboard selection, 32/40/48px computed row heights, all three appearances, disabled-link semantics, 320px/390px overflow, RTL Persian navigation, Fluent brand accent, touch activation, light/dark tokens, forced-colors emulation, reduced motion, Chromium accessibility tree, console/network errors and cleanup.

Per-cell JSON and screenshots are retained in `runtime/`:

- `chrome-webassembly.json`, `chrome-server.json`, `edge-webassembly.json`, `edge-server.json`.
- Each cell has desktop light/dark, RTL, 320px, 390px, forced-colors and reduced-motion PNG captures.

## Explicit limitations

- Forced-colors was checked with browser emulation, not native Windows Contrast Themes.
- Chromium accessibility-tree inspection is not spoken screen-reader acceptance. NVDA, Narrator and VoiceOver speech were not tested.
- No independent human designer signature, pixel-diff certification or blanket WCAG certification is claimed.
- No stable `Dev`, `main`, 2.x package, release or deployment was changed. No NuGet package was published.
