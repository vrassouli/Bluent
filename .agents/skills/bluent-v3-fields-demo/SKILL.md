# Bluent v3 Fields Demo — Issue #668

> Unreleased v3 work. Keep all changes on `v3/issue-668-fields-demo` and target `bluent-v3`. Never merge v3 work to `Dev`, `main`, or a 2.x/release line as part of this task.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/668
- Parent Demo coverage work: #421
- Canonical DateField record: `docs/v3/components/date-field.md`
- Family route ledger: `docs/v3/quality/COMPONENT-LAB-COVERAGE.json`
- Evidence: `docs/v3/quality/evidence/issue-668/README.md`
- Issue-specific Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 136 (`7a328fe9-730b-808a-8009-1fe1516937f2`). Boards are listed in the evidence README.

## Family navigation

`/components/fields` is a navigation-only index. The dedicated routes are:

- TextField — `/components/text-fields`
- NumericField — `/components/numeric-fields`
- DateField — `/components/date-fields`
- TimeField — `/components/time-fields`
- MaskedField — `/components/masked-fields`
- OtpField — `/components/otp-fields`
- SelectField — `/components/select-fields`
- Checkbox — `/components/checkboxes`
- Switch — `/components/switches`

The index must link to every family represented in the prior aggregate page. Do not remove the direct routes or silently reduce the examples to static placeholders. Each page owns its own IDs, labels, model values and validation fixture. Keep page-local state isolated; do not reuse one EditContext/model between unrelated examples.

## NumericField<float> runtime invariant

In `NumericFieldValuePipeline.TryStep<TValue>`, the float branch must preserve the boxed runtime type. C# conditional-expression numeric promotion can turn the float result into a boxed double unless the float branch is explicitly cast to `object` before joining the conditional expression. That mismatch produces `InvalidCastException: Double -> Single` when the result is consumed as `TValue=float`.

Keep both `float` and `float?` regression tests. The NumericFields showcase should retain the float example with a distinct ID and a visible status value so browser stepping can prove the full binding pipeline.

## DateFields showcase guardrails

`DateFields.razor` is a discovery/showcase page, not a component API expansion. Verify every parameter against the existing component source and canonical DateField docs. Current examples cover nullable DateTime and DateOnly, inclusive Min/Max, `Culture`, `Mode` (`DaySelect`, `MonthSelect`, `YearSelect`), `DateClass`, disabled, `DisplayCalendar=false`, `EndAddon` replacement and `EditForm` validation. Preserve the existing component contract; do not invent typed parameters, calendar behaviors or popup ownership.

Use a unique `id` per control, target it with its associated label, and use one model property per independently demonstrated value. RTL composition should be explicit while date segments remain component-owned. A dedicated page must be directly addressable and refreshable.

## Navigation, design and migration

- The Demo side navigation must expose DateField's dedicated route.
- The #668 migration gate is complete: `/components/fields` is the index linking to all nine verified dedicated routes. For future family additions, keep the index stable and link to the new independently addressable page after it is populated and checked.
- Update the #421 route ledger without changing its overall `representative_only` coverage classification unless a separate full-API evidence effort proves that claim.
- The owned Penpot file is the design source of truth. Review the issue-specific route map, per-page anatomy and migration gate boards; record real page/board IDs and honest AI review provenance. Do not claim human designer sign-off or pixel-diff certification.
- Do not modify released 2.x consumers or public APIs.

## Verification

```bash
node --check scripts/quality/probe_v3_fields_showcase.mjs

dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj \
  --configuration Release --no-restore \
  --filter FullyQualifiedName~NumericFieldValuePipelineTests

dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj \
  --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj \
  --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj \
  --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore

python3 scripts/quality/check_v3_numericfield_contract.py
python3 -m unittest discover -s scripts/quality -p test_v3_numericfield_contract.py -v
python3 scripts/quality/check_v3_component_lab.py
python3 -m unittest discover -s scripts/quality -p test_v3_component_lab_acceptance.py -v
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

Chrome runtime probe:

```bash
BROWSER_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
node scripts/quality/probe_v3_fields_showcase.mjs <origin>
```

Set `BLUENT_FIELDS_RENDER_MODE=InteractiveServer local Release` to use the production SSR compatibility routes (`/components/numeric-fields-server` and `/components/date-fields-server`) and wait for their live circuit-ready markers. For GitHub Pages, run the Release publish output under `/Bluent-V3-Demo/` with `404.html` copied from `index.html`; exercise every deep link and refresh. Retain the three JSON reports alongside `docs/v3/quality/evidence/issue-668/README.md`.

Chrome and browser emulation are not Edge, native OS high-contrast, or spoken assistive-technology certification. Report precisely which renderer, browser and responsive surface was tested.
