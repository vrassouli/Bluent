# DataList #475 — runtime, build and delegated acceptance evidence

Date: 2026-12-13

## Delivery identity

- Repository: vrassouli/Bluent.
- Reviewed task head: cbab0ea0442cf870fa09a52a7a0d60743bb7317b.
- Merged PR: [#633](https://github.com/vrassouli/Bluent/pull/633), target bluent-v3.
- Merge commit: 526a64c97cbc96f7210fd7125e99dc956b4e1afc.
- The implementation branch v3/issue-475-datalist was merged into bluent-v3 by PR #633. The current local checkout is v3/issue-475-design-acceptance, based on the merge commit above; the acceptance follow-up contains uncommitted documentation, probe and evidence additions pending commit/PR.

## Environment and local runtime

- Host: Windows VHD-PC4; .NET SDK 11.0.100; component target net10.0.
- Browser engines: Google Chrome 158.0.8127.108 and Microsoft Edge 159.0.4402.55.
- Original Debug-host checks: http://127.0.0.1:5295/components/data-lists.
- Additional production checks: the SSR demo was published in Release, launched with ASPNETCORE_ENVIRONMENT=Production, and exercised through /compatibility/data-lists-server using a real InteractiveServer circuit and SignalR WebSocket upgrade (HTTP 101). The route is isolated to the demo SSR host; it does not add or change DataList's public package API.

### Production-published InteractiveServer browser matrix

The production harness is retained in:

- scripts/quality/run_v3_datalist_server.ps1
- scripts/quality/probe_v3_datalist_server.mjs
- src/Bluent.UI.Demo.SSR/Components/Pages/DataListInteractiveServerProbe.razor

Run with:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_datalist_server.ps1 -Browser Both
~~~

Results: **Chrome 18/18** and **Edge 18/18** checks passed (**36/36 total**) against the production-published InteractiveServer app. Each browser established a Blazor SignalR WebSocket connection with status 101. The matrix verifies:

1. The interactive route becomes ready; collection-backed Single renders the named listbox with eight options; provider-backed Multiple renders a named multiselect listbox.
2. The provider returns a virtualized window from 1,000 records rather than rendering the complete collection; materialized absolute data-bui-data-list-index values are stable.
3. The empty collection renders the supplied EmptyContent text inside the component's role=status element.
4. Pointer selection updates aria-selected and the parent-bound selected record(s) in both Single and Multiple modes.
5. On the provider list, End moves to and focuses absolute record 999, Home returns to record 0, ArrowDown moves to record 1, and Multiple focus movement does not alter the selected record.
6. A simulated provider exception displays the accessible role=alert; Retry restores records and retains the current selection.
7. A 390px-wide viewport has no document-level horizontal overflow; RTL is inherited; Dark theme styling can be applied; browser forced-colors emulation activates.

No application console errors or HTTP responses >= 400 were observed in either production browser run. The expected simulated provider exception is logged by the demo during the error/retry exercise.

Per-browser JSON and captures are retained in browser-production/:

- Chrome: chrome-interactive-server-datalist.json, chrome-interactive-server-initial.png, chrome-interactive-server-390px.png, chrome-interactive-server-forced-colors.png.
- Edge: edge-interactive-server-datalist.json, edge-interactive-server-initial.png, edge-interactive-server-390px.png, edge-interactive-server-forced-colors.png.

The earlier Debug-host checks also exercised collection/provider selection, 1,000 records, virtualized absolute-index navigation, provider error/retry, and responsive layout.
### Native Windows High Contrast Black — headed Edge / Production InteractiveServer

Harness: scripts/quality/run_v3_datalist_native_highcontrast.ps1, reusing the repository native Windows SPI_GETHIGHCONTRAST / SPI_SETHIGHCONTRAST helper and the production browser probe.

- Windows High Contrast Black was actually enabled for the duration of the headed Edge test. The initial production page load reported native matchMedia forced-colors:active and prefers-contrast:more as true before the browser probe separately exercised its emulation assertion.
- Edge 159.0.4402.55: **19/19 checks passed**, including native OS assertion, real SignalR 101, collection/provider listbox semantics, 1,000-row virtualization, selection callbacks, End/Home/ArrowDown, EmptyContent, provider failure/retry, 390px responsive layout, RTL and Dark theme.
- Native-computed DataList root and first-option foreground/background values were captured in JSON; initial, 390px and forced-colors screenshots were retained.
- Original Windows High Contrast state was flags 126, enabled=false, scheme High Contrast Black. Test state was flags 127, enabled=true. After the run, Windows state was read back as flags 126, enabled=false, same scheme; restoredExactly=true.
- Evidence: native-windows-high-contrast/windows-native-highcontrast-state.json, native-windows-high-contrast/edge-native-interactive-server-datalist.json and the three edge-native-interactive-server-*.png captures.

This is actual native Windows Contrast Themes evidence, not browser emulation. Windows Narrator Speech Recap was also inspected on the live DataList demo. It announced the Single list name, first option label and 1-of-8 position; for Multiple it announced the accessible list name, multiselectable/selected state, first option label, 1-of-14 materialized-window position and non-selected state, plus the live selected-record count. The exact excerpt and method are retained in native-windows-high-contrast/narrator-speech-recap.txt. This is partial spoken-AT verification, not an exhaustive keyboard speech matrix or WCAG certification; NVDA and VoiceOver were not run. No independent human designer signature is claimed.

## Design and delegated review

Authoritative design workspace: **Bluent v3 Design System**, Penpot file ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.

- [Page 88 — DataList design acceptance](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=b1a7d3e0-32bb-800d-8008-16b55622b804)
- Anatomy/API board: b1a7d3e0-32bb-800d-8008-16b5565bb798
- States/themes/responsive board: b1a7d3e0-32bb-800d-8008-16b55cc8139a
- Accessibility/keyboard/lifecycle board: b1a7d3e0-32bb-800d-8008-16b5652e3271

The three native editable Penpot boards were opened and reviewed against the source/API contract and retained runtime evidence. The delegated AI design/engineering review accepted the semantic split, public API compatibility, mutually exclusive source model, states, themes, responsive/RTL direction, virtualization keyboard behavior and lifecycle ownership. This is an AI-performed acceptance; it is not an independent human designer signature or a pixel-diff certification.

## Build and automated checks

Commands run from the repository root:

~~~powershell
npm run build --prefix src\Bluent.UI.Scripts
npm run build:scss --prefix src\Bluent.UI
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
dotnet pack src\Bluent.UI\Bluent.UI.csproj --configuration Release --no-build --no-restore --output artifacts\issue-475\packages
python scripts\quality\check_v3_docs_contract.py
python scripts\quality\check_v3_skill_contract.py
python scripts\quality\check_markdown_links.py
git diff --check
~~~

Recorded results on the reviewed merge head: ESM/global JavaScript bundles built; Sass compilation succeeded; full Release solution build completed with 0 warnings and 0 errors; full .NET suite passed **632/632, 0 skipped**; compiled CLR export baseline passed with no missing/ambiguous/hidden members and no unintended public API change; Bluent.UI.1.0.0.nupkg was produced and inspected. The additional production SSR Release publish succeeded as part of the browser harness.

Exact-head hosted CI on cbab0ea0442cf870fa09a52a7a0d60743bb7317b completed **12/12 workflows successfully**, including the real compatibility browser and portal labs. Documentation, token, Skill routing, interaction source, package boundary, component lab, menu runtime, baseline quality and Public Component Census gates passed.

## Known limits / observations

- Native Windows High Contrast Black was enabled and verified on headed Edge/Production InteractiveServer (19/19); the initial system state was restored exactly. Browser forced-colors emulation was also exercised separately.
- Windows Narrator Speech Recap partially verified list names, option labels/positions, selection and live summary. NVDA/VoiceOver and exhaustive spoken keyboard-navigation acceptance were not run; see native-windows-high-contrast/narrator-speech-recap.txt.
- No independent human design signature or PNG pixel-diff certification is claimed.
- The original Debug Edge run reported a development hot-reload tooling 404 for /_framework/dotnet-browser-tools/hot-reload-settings.json; the production-published browser runs recorded no HTTP errors.
- The implementation and these acceptance follow-ups target the unreleased bluent-v3 integration line only; no stable Dev/main, 2.x package release, publication or deployment was changed.
