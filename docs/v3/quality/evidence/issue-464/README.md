# Issue #464 — DropdownList evidence ledger

> Current status: **delegated AI technical/design review complete · ready for `bluent-v3` integration** (unreleased). All evidence is scoped to `v3/issue-464-dropdownlist`; no `Dev`/`main`/stable package or deployment changes are included.

## Design provenance

Owned Penpot file **Bluent v3 Design System**, Page 82 (`a447c3e1-4964-807c-8009-1202f7b42f06`). Editable boards: anatomy/API (`a447c3e1-4964-807c-8009-12036bf2efce`), states/filtering/virtualization (`a447c3e1-4964-807c-8009-120370be883e`) and accessibility/keyboard/RTL/responsive (`a447c3e1-4964-807c-8009-1203a978261c`). All three editable board exports were re-inspected on 2026-12-09 and accepted in a maintainer-requested delegated AI design/API review. Board labels record **AI REVIEWED · DESIGN ACCEPTED (DELEGATED)**. This is not independent human designer sign-off or pixel-diff certification.

## Local .NET and contract checkpoints

| Gate | Command / evidence | Result |
|---|---|---|
| Focused renderer regressions | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DropdownSelectRenderSemanticsTests` | **10/10 passed** |
| Full solution Release build | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| Full solution .NET tests | `dotnet test Bluent.sln --configuration Release --no-build` | **508/508 passed** |
| Demo.Pages Release build | `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| Demo.SSR Release build / production publish | `dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror`; browser runner also `dotnet publish -c Release` | **0 warnings / 0 errors; production publish succeeded in both Server runs** |
| JS and Sass | `npm run build --prefix src/Bluent.UI.Scripts`; `npm run build:scss --prefix src/Bluent.UI` | Both builds succeeded |
| Docs contract | `python scripts/quality/check_v3_docs_contract.py` | **0 findings** |
| Skills contract | `python scripts/quality/check_v3_skill_contract.py` | **7 reviewed files / 0 errors** |
| Markdown links | `python scripts/quality/check_markdown_links.py` | **342 files / 0 broken links** |
| Whitespace/error check | `git diff --check` | Pass |

## Real browser matrix

The four cells were run locally on Dev01 with isolated headless browser profiles against the current branch source. WebAssembly used the Debug demo host; Server used a fresh production-published SSR host with `ASPNETCORE_ENVIRONMENT=Production` and the InteractiveServer circuit readiness marker.

| Browser | Runtime | Assertions | Result |
|---|---|---:|---|
| Chrome | Debug WebAssembly | 15/15 | Pass |
| Edge | Debug WebAssembly | 15/15 | Pass |
| Chrome | Production-published InteractiveServer | 16/16 | Pass |
| Edge | Production-published InteractiveServer | 16/16 | Pass |
| **Total** | **4 cells** | **62/62** | **All pass; no JS exceptions** |

Assertions cover Blazor mount and Server circuit readiness, native trigger buttons, no nested interactive buttons, whole-control disabled and invalid attributes, RTL computed direction, listbox/option semantics, logical virtualized position and set size, ArrowDown and a resolved `aria-activedescendant`, Escape closure with focus returned to trigger, multi-select `aria-multiselectable` and initially selected display, external Values update, and 320px no-horizontal-overflow. The multi-select check resets the virtual viewport before inspecting the first selected options so the assertion does not mistake a later virtual window for missing initial values.

Machine-readable reports and rendered screenshots:

| Cell | Report | Screenshot |
|---|---|---|
| Chrome / WebAssembly | `runtime/chrome-wasm/report.json` | `runtime/chrome-wasm/dropdown-lists.png` |
| Edge / WebAssembly | `runtime/edge-wasm/report.json` | `runtime/edge-wasm/dropdown-lists.png` |
| Chrome / InteractiveServer | `runtime/chrome-server/report.json` | `runtime/chrome-server/dropdown-lists.png` |
| Edge / InteractiveServer | `runtime/edge-server/report.json` | `runtime/edge-server/dropdown-lists.png` |

The runner's final cleanup smoke was also checked: Chrome/WebAssembly passed 15/15 and the post-run process scan found **zero** remaining Chrome/Edge processes using a `bluent-v3-464-*` profile. The cleanup targets only the exact profile path created by that QA run, not the user's normal browser session.

These are local browser-runtime/DOM assertions, not a human visual parity review. Chromium accessibility-tree checks, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance and WCAG/AT certification are not claimed.

## New regressions covered

- Existing multi-value hydration remains in place; tests cover same-value provider replacement, duplicate values and unresolved values. The original #411 behavior was already fixed in #463 PR #610.
- One-way scalar `Value` updates are reflected even without `ValueChanged`.
- A resolver returning an item with a different value no longer leaves a previous selected item displayed as the new value.
- Multi-select parameter lifecycle no longer runs scalar `Value` synchronization and cannot overwrite the `Values` selection snapshot.
- Starting a new active virtualized index cancels the previous provider request; filter/dispose paths cancel outstanding requests too.

## Exact-head hosted CI and shared browser regression

The implementation head `bc23ece0e6f791581143fd4965e65a5995b649ea` completed **63/63 GitHub check runs successfully**, with zero failures or pending checks. The Button Runtime workflow (`48391319406`), Compatibility Browsers (`48391319381`) and DropdownSelect interaction/source workflow (`48391320080`) are green. The shared Button probe matrix was rerun locally after its targeting correction: **304/304** across Chrome/Edge × WebAssembly/InteractiveServer; full solution tests remain **508/508**. These figures are tied to the listed SHA; the review-record commit triggers a fresh exact-head CI run.

## Delegated review result and remaining limits

The implementation and retained evidence received a maintainer-requested delegated AI technical/design review on 2026-12-09. The review found no source/API/ARIA/ownership or responsive/RTL contradiction in the reviewed scope. The current public API remains unchanged; per-option `Disabled` and type-ahead are explicitly excluded. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance, independent human designer sign-off, pixel-diff certification and blanket WCAG certification are not claimed. The broader Epic #416 demo/interaction-primitives workstreams (#420/#421) remain tracked separately and do not replace this component-specific evidence.
