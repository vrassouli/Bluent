# Issue #668 — Fields demo migration and runtime fix

- Issue: https://github.com/vrassouli/Bluent/issues/668
- Branch: `v3/issue-668-fields-demo` (PR target: `bluent-v3` only)
- Date: 2026-12-20
- Review type: delegated AI source, design, accessibility and acceptance review; no independent human sign-off is claimed.

## Findings and remediation

The published aggregate Fields showcase contained a `NumericField<float>` example. The actual runtime exception was reproduced in a regression test before applying the fix: `NumericFieldValuePipeline.TryStep<float>` and `TryStep<float?>` both threw `InvalidCastException` because the conditional expression promoted the `float` branch to `double` before boxing. The downstream generic conversion then attempted to unbox a `Double` as `Single`.

The float branch now explicitly boxes the checked `float` value as `object`, preventing conditional numeric promotion. Two regression tests cover `float` and `float?`; the focused suite passes 29/29. A real Chrome interaction also steps the dedicated float example from 1.5 to 2.0 with no exception.

The old aggregate page mixed nine families, including independently stateful controls and an orphan label. It is now a navigation-only Fields index. Existing component-family APIs were not changed and their existing examples remain on their dedicated pages.

## Route inventory

| Family | Dedicated route | Page |
| --- | --- | --- |
| TextField | `/components/text-fields` | `TextFields.razor` |
| NumericField | `/components/numeric-fields` | `NumericFields.razor` |
| DateField | `/components/date-fields` | `DateFields.razor` (new) |
| TimeField | `/components/time-fields` | `TimeFields.razor` |
| MaskedField | `/components/masked-fields` | `MaskedFields.razor` |
| OtpField | `/components/otp-fields` | `OtpFields.razor` |
| SelectField | `/components/select-fields` | `SelectFields.razor` |
| Checkbox | `/components/checkboxes` | `Checkboxes.razor` |
| Switch | `/components/switches` | `Switches.razor` |

`/components/fields` remains a stable Fields index and links to all nine routes. The DateField page has isolated bindings and unique IDs and demonstrates nullable `DateTime` with inclusive bounds, `DateOnly` under `fa-IR` and RTL, Day/Month/Year modes, `DateClass`, disabled state, `DisplayCalendar=false`, `EndAddon` replacement, `EditForm` validation and a consumer snippet. The NumericFields page now explicitly demonstrates `float` stepping.

The Demo side navigation includes DateField. The existing field pages remain independently addressable. The #421 Component Lab route ledger now points at the per-family demo routes; its overall API coverage classification remains `representative_only` and is not promoted to a full-API claim.

## Design artifact and parity review

Owned Penpot file: **Bluent v3 Design System**, file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

Issue-specific page: **136 · Fields showcase information architecture · #668**, page ID `7a328fe9-730b-808a-8009-1fe1516937f2`.

Editable boards:

1. `#668 · Fields index and demo route map` — `7a328fe9-730b-808a-8009-1fe151afb1bb`
2. `#668 · Dedicated field page anatomy` — `7a328fe9-730b-808a-8009-1fe154aea96f`
3. `#668 · Migration and verification gates` — `7a328fe9-730b-808a-8009-1fe156729427`

The boards document the Fields information architecture, a reusable page anatomy and safe migration gates. Their typography/shape geometry was corrected and all three boards were exported and visually inspected. Implementation parity was checked against the actual routes, content, IDs and navigation. This is delegated AI design review, not independent human designer approval or pixel-diff certification.

## Verification evidence

All focused browser reports use Chrome and are retained beside this README:

- `wasm-chrome.json` — 27/27: local Debug WebAssembly; `/components/fields` plus all nine family routes open directly and survive refresh; the index links all nine; DateField navigation, unique IDs/label targets, float ArrowUp, DateField states and 320px layout pass with no runtime signals.
- `interactive-server.json` — 26/26: local Release InteractiveServer; the index and all nine family routes open directly and survive refresh; the actual server circuit-ready gates on NumericField and DateField compatibility pages, Float ArrowUp, route matrix, IDs/labels and navigation pass with no runtime signals.
- `github-pages-fallback.json` — 27/27: published Release WebAssembly output served under `/Bluent-V3-Demo/` with an `index.html` → `404.html` fallback; the index and all nine family routes open directly and survive refresh; index navigation, float interaction, DateField scenarios and 320px layout pass with no runtime signals.

The Pages fallback simulation returns the fallback HTML for extensionless deep links, just as the repository's GitHub Pages deployment strategy expects; the browser then resolves the route client-side. It is a local simulation of the deployment contract, not evidence that the remote GitHub Pages deployment has already updated.

Additional checks completed before full solution verification:

- `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` — passed.
- `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror` — passed.
- `dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror` — passed.
- `dotnet publish src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore` — passed; 404 fallback built and tested locally.
- `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~NumericFieldValuePipelineTests` — 29/29.
- `python3 scripts/quality/check_v3_numericfield_contract.py` and `python3 -m unittest discover -s scripts/quality -p test_v3_numericfield_contract.py -v` — passed (14/14 Python cases).
- `python3 scripts/quality/check_v3_component_lab.py` and `python3 -m unittest discover -s scripts/quality -p test_v3_component_lab_acceptance.py -v` — passed; the pre-existing source guard was updated to assert the nine dedicated family routes and resolve each family to its own Razor page (16/16 guard tests).
- `python3 scripts/quality/check_v3_docs_contract.py`, `python3 scripts/quality/check_v3_skill_contract.py`, and `python3 scripts/quality/check_markdown_links.py` — passed after the final Issue-specific README/Skill entries.
- `node --check scripts/quality/probe_v3_fields_showcase.mjs` — passed.

## Review scope and limitations

Checked: public API preservation; typed values and float boxing; route inventory and reachability; direct navigation and refresh; duplicate IDs and label associations; scoped fixture models; DateField validation, RTL and culture example; 320px WebAssembly layout; SSR circuit interactivity; static Pages fallback; docs, route ledger and design-to-code mapping.

Browser tests were run in Chrome, not Edge. Native OS forced-colors/high-contrast and spoken NVDA/VoiceOver acceptance were not run as part of #668. The SSR probe uses the existing compatibility layout, so the 320px responsive check is performed on the actual WebAssembly product shell and published Release static output instead. The full component-library census in #421 remains `representative_only`, not a claim that every public parameter is represented by an interactive sample.

No NuGet package, public component API, stable branch, `main`, or `dev` branch was changed. No deployment or merge to stable branches is authorized by this issue. The exact reviewed source commit and CI state are recorded in the PR and issue acceptance comment after the commit is created.
