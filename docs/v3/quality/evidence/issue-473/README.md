# Toolbar #473 — implementation, independent review and evidence

> **Delegated AI technical/design acceptance complete after remediation · exact-head hosted CI pending · unreleased.** PR #628 targets bluent-v3. No stable 2.x package, branch or release is changed.

## Design provenance and decision

Owned design file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page 0:1. Editable boards:

- [Anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-260), node 449:260, status node 449:300.
- [States/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-301), node 449:301, status node 449:377.
- [Keyboard/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-378), node 449:378, status node 449:410.

Penpot was not connected to the correct Bluent v3 file, so the authorized Figma fallback was used. The Microsoft Fluent 2 Community file remains read-only and was not edited. The three owned boards were read, visually inspected, and compared to source/API behavior, Fluent 2 Toolbar guidance and the WAI-ARIA APG Toolbar pattern. Their footers now state **AI REVIEWED · DESIGN ACCEPTED (DELEGATED)** with explicit evidence boundaries. This is a delegated AI design decision, not a human designer signature, screenshot pixel-diff certification or native assistive-technology sign-off.

## Independent review findings and remediation

### F-01 — ToolbarButton selector mismatch (Medium; fixed)

The public ToolbarButton emits .bui-toolbar-button, but horizontal and vertical Toolbar layout rules in _toolbar.scss selected only the legacy .toolbar-button. Consequently, axis-specific height/width sizing did not reach the current public component. Added .bui-toolbar-button alongside .toolbar-button in both axis selectors, preserving legacy compatibility. Added a real-browser geometry assertion using getBoundingClientRect() to prove that visible vertical ToolbarButtons share the available column width within 1px.

### F-02 — Migration ledger number collision after base advancement (Low; fixed)

Concurrent base-branch work reused migration record M61. Reconciled the ledger without dropping any record: Overflow #472 = M61, Toolbar #473 = M62, DataGrid #474 = M63. Updated task Skills and project ledger references.

## Implementation and responsibility boundaries

- Preserve the existing Toolbar, ToolbarButton, ToolbarDivider, ToolbarButtonAppearance and inherited abstract Overflow public API.
- Toolbar owns host semantics (role=toolbar, aria-orientation) and root-scoped roving focus.
- One Tab stop; axis-aware arrows, Home/End, wrapping, RTL visual order, native Enter/Space and normal Tab exit; skip hidden, inert, disabled and overflowed commands.
- Dropdown and Overflow menus retain focus ownership when detached; Toolbar does not steal focus from their MenuList.
- Button owns primary command behavior; Popover owns positioning/dismissal/focus restoration; MenuList owns menu traversal; Overflow owns responsive measurement/observers.
- Icon-only primary actions use MenuLabel as the accessible name only when the consumer has not supplied an explicit ARIA name.
- ToolbarDivider uses an axis-correct semantic separator in the toolbar and remains MenuDivider in overflow.
- No new public API, DI registration, global token, font, icon asset, package or competing keyboard/overflow subsystem.

## Validation after current base sync and review fix

| Check | Result |
|---|---:|
| Full Release solution build | 0 warnings / 0 errors |
| Full solution tests | 596/596 |
| Toolbar focused HtmlRenderer/source tests | 6/6 |
| Toolbar Chrome × WebAssembly | 24/24 |
| Toolbar Chrome × production InteractiveServer | 25/25 |
| Toolbar Edge × WebAssembly | 24/24 |
| Toolbar Edge × production InteractiveServer | 25/25 |
| **Toolbar browser total** | **98/98** |
| MenuList consumer Chrome/Edge × WASM/production Server | 29/29 per cell; 116/116 total |
| v3 documentation contract | 0 findings |
| Skills contract | 7 reviewed files; 0 errors |
| Markdown links | 392 files checked |
| Compiled public inventory | 66/66 |
| node --check / git diff --check | pass |

The four Toolbar browser runs exercised horizontal, vertical, RTL, named toolbars, roving tabindex, keyboard movement, Home/End, disabled/toggled state, callbacks, Dropdown/Popover/MenuList ownership, responsive Overflow relocation, focus repair and vertical equal-width geometry. Both production InteractiveServer runs established a SignalR WebSocket with HTTP 101. No unhandled JS exceptions, app HTTP failures or network errors were reported. QA-owned browser/process cleanup reported zero remaining processes.

The MenuList consumer probe was independently rerun after base synchronization across Chrome/Edge and WebAssembly/production Server. All four cells passed 29/29; each reported browser-root, browser-profile and app cleanup success.

The branch was synchronized with the advancing bluent-v3 base, including concurrent DataGrid #474 changes. Generated JS/CSS bundles were rebuilt from TypeScript/SCSS using repository build commands, not manually edited. The migration ledger preserves Overflow #472 as M61, Toolbar #473 as M62 and DataGrid #474 as M63.

## Fluent and accessibility review criteria

Reviewed against:

- [Microsoft Fluent 2 — Toolbar usage](https://fluent2.microsoft.design/components/web/react/core/toolbar/usage): group related task actions; maintain a one-row toolbar and use Overflow rather than wrapping; name toolbars; provide accessible names for icon-only commands; keep labels concise.
- [WAI-ARIA APG — Toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/): toolbar role/name/orientation, one sequential Tab stop, axis-appropriate arrow navigation, optional wrapping and Home/End.
- [WAI-ARIA APG — Toolbar example](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/): reference interaction and implementation cautions.
- Bluent component ownership, Button semantics, Popover/MenuList contracts, Overflow observer/lifecycle contract and existing theme/token architecture.

## Evidence boundaries and remaining gate

Not claimed: native Windows Contrast Themes testing, spoken Narrator/NVDA/VoiceOver output, native screen-reader acceptance, screenshot pixel-diff visual certification, or blanket WCAG certification. Browser-emulated forced-colors and AX/DOM inspection do not substitute for native OS and spoken AT testing. The design boards are reviewed behavior/state contracts, not pixel-exact screenshots of the running site.

Local build/test/review evidence is complete. The current final review commit still requires exact-head GitHub hosted CI to finish. PR #628 must remain open until those hosted checks are green; issue #473 must not be marked Done until the reviewed PR is accepted and merged into bluent-v3.

## Full review record

See [AI-REVIEW.md](AI-REVIEW.md) for the criteria-by-criteria delegated acceptance decision, findings, remediation and review limitations.

## Reproducible commands

~~~powershell
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
python scripts/quality/audit_v3_public_inventory.py --check
node --check scripts/quality/probe_v3_toolbar.mjs
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Browser Chrome -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Browser Chrome -Mode Server
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Browser Edge -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_toolbar.ps1 -Browser Edge -Mode Server
node scripts/quality/probe_v3_menulist_consumers.mjs WASM chrome
node scripts/quality/probe_v3_menulist_consumers.mjs Server chrome
node scripts/quality/probe_v3_menulist_consumers.mjs WASM edge
node scripts/quality/probe_v3_menulist_consumers.mjs Server edge
~~~