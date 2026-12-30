# List (#468) — runtime QA evidence

**Date:** 2026-12-10
**Branch:** `v3/issue-468-list`
**Integration target:** `bluent-v3`
**Probe:** `scripts/quality/run_v3_list.ps1` + `scripts/quality/probe_v3_list.mjs`

## Browser matrix

The same shared `Lists` showcase is executed in Chrome and Edge, each against the actual Blazor WebAssembly host and a production-published InteractiveServer host. The server host uses `/compatibility/lists-server`, an explicit `@rendermode InteractiveServer` route that renders the exact shared `Lists` component and exposes a circuit-ready sentinel. This avoids treating static SSR prerender as interactive server evidence.

| Browser | Host | Route | Assertions | Console / network / exceptions |
| --- | --- | --- | ---: | --- |
| Chrome | WebAssembly | `/components/lists` | 20/20 | 0 |
| Chrome | Production InteractiveServer | `/compatibility/lists-server` | 20/20 | 0 |
| Edge | WebAssembly | `/components/lists` | 20/20 | 0 |
| Edge | Production InteractiveServer | `/compatibility/lists-server` | 20/20 | 0 |
| **Total** | **4 cells** | | **80/80** | **0** |

Per-cell JSON and PNG files are stored beside this report in `runtime/`.

## Coverage in every cell

- The live showcase renders all 10 List roots, with five named selection listboxes and four native list roots.
- Every listbox has the expected option count, accessible name, and exactly one roving Tab stop.
- Single-select ArrowDown moves focus, the roving Tab stop and selection, while keeping exactly one selected option.
- Multiple-select ArrowUp moves focus without modifying selection; Space toggles the focused option and preserves independent selections. There are no nested interactive descendants inside options.
- `SelectionMode.None` renders its action as a native button and the Blazor callback updates the visible demo counter.
- Navigation remains native `ul/li/a`, preserves external targets, and reports route-current state appropriate to the host URL.
- 320px and 390px viewports do not introduce horizontal page overflow.
- RTL direction inheritance, Light/Dark theme token presence, browser-emulated forced-colors, and reduced-motion transition suppression are checked.
- The Chromium accessibility tree contains listbox, option and list structures.
- No unexpected browser exception, console error, failed network request or HTTP error is observed.

## Evidence files

Each cell produces a JSON record and seven screenshots: desktop Light, 320px, 390px, desktop RTL, desktop Dark, forced-colors and reduced-motion.

| Cell | JSON | Screenshot prefix |
| --- | --- | --- |
| Chrome / WebAssembly | `runtime/chrome-webassembly.json` | `runtime/chrome-webassembly-*` |
| Chrome / production InteractiveServer | `runtime/chrome-server.json` | `runtime/chrome-server-*` |
| Edge / WebAssembly | `runtime/edge-webassembly.json` | `runtime/edge-webassembly-*` |
| Edge / production InteractiveServer | `runtime/edge-server.json` | `runtime/edge-server-*` |

## Native Windows Contrast Themes and NVDA

**Native acceptance result: 7/7 checks passed.** The test ran on Windows 11 Pro with the built-in **High Contrast White** theme genuinely enabled (not browser-emulated), a headed Microsoft Edge window, and the production-published InteractiveServer route /compatibility/lists-server.

The runner started NVDA **2026.3.2** with an isolated temporary configuration and captured its actual speech.speech.speak debug events. Windows UI Automation inspected the browser accessibility providers; Win32 native keyboard injection exercised the focused options. The test confirmed:

- Windows reports forced-colors: active while native High Contrast White is enabled.
- Five named Listbox instances render in the live circuit; UI Automation exposes Workspace sections and Choose categories as List controls and their options as ListItem controls.
- Native ArrowDown moves focus from My files to Recent.
- Native Space selects the focused Books option in the multiple-select list.
- NVDA announces all four exercised option names: My files, Recent, Books, and Computers, including list/option context, position and selection state.
- Forced-colors remains active through native keyboard interaction.

The runner restored the exact original Windows High Contrast state after the test: flags **126**, disabled, with the original High Contrast White scheme retained. NVDA's temporary profile and the test host/browser were cleaned up.

| Artifact | File |
| --- | --- |
| Native result (7/7) | native-windows-high-contrast/edge-server-native-hc-white-nvda.json |
| Windows UI Automation detail | native-windows-high-contrast/edge-server-native-hc-white-nvda-uia.json |
| NVDA speech-event transcript | native-windows-high-contrast/edge-server-native-hc-white-nvda-speech.txt |
| Before / after screenshots | native-windows-high-contrast/edge-server-native-hc-white-before-native-uia.png, edge-server-native-hc-white-after-native-uia.png |
| Test entrypoints | scripts/quality/run_v3_list_native_windows.ps1, probe_v3_list_native_windows.mjs, probe_v3_list_native_uia.ps1 |



## Genuine browser zoom at 200%

**Native browser zoom result: 7/7 checks passed.** A headed Microsoft Edge instance loaded the production-published InteractiveServer route `/compatibility/lists-server`. A Win32 `keybd_event` helper sent five real `Ctrl+Shift+OEM_PLUS` keystrokes to the isolated, foreground Edge process. The test did not use CDP device emulation, CSS zoom, a page transform or an emulated viewport.

| Measurement | 100% baseline | Native 200% zoom |
| --- | ---: | ---: |
| `devicePixelRatio` | 1 | 2 |
| CSS viewport width | 1016px | 508px |
| document client / scroll width | 1001 / 1001px | 500 / 500px |
| List option height | 36px | 36px |
| Named options rendered / visible | 4 / 4 | 4 / 4 |
| Horizontal document overflow | No | No |

`Ctrl+0` restored the original browser DPR and CSS viewport width exactly. No unexpected console, exception, HTTP or network errors were recorded.

| Artifact | File |
| --- | --- |
| Machine-readable result (7/7) | `zoom/edge-server-native-browser-zoom-200.json` |
| 100% baseline screenshot | `zoom/edge-server-zoom-100-percent.png` |
| Native 200% screenshot | `zoom/edge-server-zoom-200-percent.png` |
| Restored 100% screenshot | `zoom/edge-server-zoom-reset-100-percent.png` |
| Runner | `scripts/quality/run_v3_list_zoom.ps1` |
| Browser probe | `scripts/quality/probe_v3_list_zoom.mjs` |
| Native keyboard helper | `scripts/quality/probe_v3_list_zoom_keys.ps1` |

## Evidence limitations

- The browser runner is headless and dispatches synthetic KeyboardEvents through the real DOM/Blazor event pipeline using CDP. This verifies handler/state behavior but does not claim physical keyboard hardware input.
- Forced-colors and reduced-motion in the four-cell browser matrix are Chromium emulations. They do **not** substitute for native Windows Contrast Themes; the separate High Contrast White run above is the genuine OS-level test.
- AX-tree output is diagnostic and does **not** establish spoken NVDA, Narrator or VoiceOver acceptance. The separate NVDA check is based on actual NVDA speech-event debug records for the four named options only, not a full WCAG or end-to-end speech certification.
- Native Windows High Contrast White and a scoped NVDA 2026.3.2 speech-event session are now verified in the separate 7/7 native run above. Other Windows Contrast Theme palettes, Narrator, JAWS, VoiceOver and comprehensive spoken-content acceptance remain unverified.
- The original Penpot Page 85 remains Draft / Review Required because its MCP connection was unavailable during close-out. Three editable issue-specific boards were authored in the owned Bluent v3 Figma working file as the repository-authorized fallback (file `JfxkDgSbNr8W0ppUZPQPHc`, page `00 · Foundation research (#417)`, nodes `292:5`, `292:63`, `292:120`). Their state is delegated AI technical review only; no independent human design sign-off or pixel-diff certification is claimed.
- This is task-branch local runtime evidence. It does not represent hosted GitHub Actions, a merged release, stable 2.x behavior, or a published v3 package.
