# DataList #475 — runtime verification evidence

Date: 2026-12-12 (America/New_York)

## Environment

- Repository: `vrassouli/Bluent`, task branch `v3/issue-475-datalist`, target `bluent-v3`.
- Host: Windows VHD-PC4; .NET SDK `11.0.100`; component target `net10.0`.
- Browser engines: Google Chrome `158.0.8127.108` and Microsoft Edge `159.0.4402.55`.
- Runtime: local Bluent UI Demo, Debug host, `http://127.0.0.1:5295/components/data-lists`; dedicated headless browser processes with `document.visibilityState === "visible"`.

## Executed browser checks

The following behavior was exercised against the rebased `bluent-v3` tree including DataPager #476 (migration M65) and the DataList #475 task branch (migration M66):

DataList reuses the inherited `IAsyncDisposable` contract through an explicit implementation; no new public `DataList.DisposeAsync` method is declared. Dedicated reflection and runtime tests guard this API boundary.

1. The collection-backed Single list renders eight records; mouse selection plus ArrowDown, Home and End update focus and selection as expected.
2. The provider-backed Multiple list loads from a 1,000-record source in virtualized ranges. Materialized rows are consistently 56 CSS pixels high and the virtualized extent is 56,000 pixels.
3. From record 0, End scrolls to and focuses record 999; Home returns to and focuses record 0. ArrowUp at 0 and ArrowDown at 999 do not wrap. ArrowDown from 0 moves to 1.
4. Multiple selection updates `aria-selected` and the selection summary. Simulated provider failure displays the localized `role="alert"` message, clears the failed rows, and Retry restores the range while retaining the selected record.
5. Both listboxes have accessible names and the expected listbox/option semantics; Multiple exposes `aria-multiselectable="true"`. Selectable option templates contain no nested interactive descendants.
6. Responsive runs at 1280x960 and 390x844 showed no horizontal document overflow. RTL inspection confirmed logical selector placement and padding mirroring.
7. The empty collection example renders the supplied empty content in a `role="status"` region.

## Captures

- [Edge desktop — 1280x960](browser/browser-edge-desktop.png)
- [Edge mobile — 390x844](browser/browser-edge-mobile.png)

The screenshot captures document the rendered demo at the specified viewports. They are not a pixel-diff comparison against Figma.

## Build and automated checks

Commands run from the repository root:

```powershell
npm run build --prefix src\Bluent.UI.Scripts
npm run build:scss --prefix src\Bluent.UI
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
dotnet pack src\Bluent.UI\Bluent.UI.csproj --configuration Release --no-build --no-restore --output artifacts\issue-475\packages
python scripts\quality\check_v3_docs_contract.py
python scripts\quality\check_v3_skill_contract.py
python scripts\quality\check_markdown_links.py
git diff --check
```

Recorded results: ESM/global JavaScript bundles built; Sass compilation succeeded (the shared legacy/Bootstrap pipeline reports upstream deprecation notices); full Release solution build succeeded with 0 warnings and 0 errors; the .NET suite passed 632/632 with 0 skipped; compiled CLR export baseline passed (140 source candidates, 0 missing/ambiguous/hidden; 838 declared component properties); `Bluent.UI.1.0.0.nupkg` was produced. The documentation contract, Skill contract and local Markdown-link checks are rerun for the submitted head.

## Known limits / observations

- Edge Debug reported one 404 for `/_framework/dotnet-browser-tools/hot-reload-settings.json`, a development hot-reload tooling request. The app route and required application CSS/JS resources loaded; no application runtime exception was observed in the tested flows.
- The same Chrome/Edge core interaction smoke (record 0 selection, End=999, Home=0, ArrowDown=1, simulated provider failure and retry with selection retained) was repeated after rebase on the final source tree; both engines reported zero failed application resources. The wider checks above were also inspected on that rebased tree. This is a local Debug-host browser check, not a production-published InteractiveServer/SignalR matrix or hosted PR CI result.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver acceptance were not run.
- Penpot authentication was unavailable in this session; the approved Figma fallback boards are documented in the component design contract and migration ledger. They are editable engineering proposals, not independent human designer sign-off or pixel-diff certification.