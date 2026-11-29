# Bluent v3 MaskedField — #440 task-branch handoff

> **Review · PR #571 ready for review · unreleased.** Use only with issue [#440](https://github.com/vrassouli/Bluent/issues/440), [PR #571](https://github.com/vrassouli/Bluent/pull/571), and branch `v3/issue-440-maskedfield` targeting `bluent-v3`. Project #5 Status is Review. The existing 2.x MaskedField reference remains authoritative for released consumers.

## Retrieval order

1. [Canonical v3 MaskedField record](../../../docs/v3/components/masked-field.md) — API, mask grammar, binding/event behavior, accessibility, migration and evidence limits.
2. [Design/API contract](../../../docs/v3/design/MASKEDFIELD-DESIGN-AND-API-CONTRACT.md) — Fluent 2 crosswalk and editable Penpot provenance.
3. [Issue #440](https://github.com/vrassouli/Bluent/issues/440), [PR #571](https://github.com/vrassouli/Bluent/pull/571), actual GitHub Project #5 Status: **Review**.
4. Owned Penpot file **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), page 63 · MaskedField · Fluent Input behavior & design contract · #440; three boards: 72d836a2-c8f7-8026-8009-03f9f05794e5, 72d836a2-c8f7-8026-8009-03f9f414a05e, 72d836a2-c8f7-8026-8009-03f9f41c454a. The boards are AI REVIEWED proposals, not independent maintainer approval.
5. Source: src/Bluent.UI/Components/MaskedFieldComponent/, shared field CSS _field.scss/_text-field.scss, and shared selection source src/Bluent.UI.Scripts/src/TextField/TextField.ts.
6. Showcase/probes: /components/masked-fields, /compatibility/maskedfield-probe, /compatibility/maskedfield-server.
7. Browser scripts: scripts/quality/run_v3_maskedfield.ps1, scripts/quality/probe_v3_maskedfield.mjs; JSON/PNG evidence under docs/v3/quality/evidence/BLUENT-MASKEDFIELD-*.

## API and behavior rules

- Package/namespace: Bluent.UI / Bluent.UI.Components.
- Component uses native input[type=text] and inherits InputBase<string?> through BluentFieldComponentBase<string?>.
- Direct parameters: required Mask; optional AsciiDigits=false; ArabicToPersianConversion=false.
- Inherited Value, ValueChanged, ValueExpression, EditContext, field identity, StartAddon, EndAddon, Size, BindValueEvent, Class, Style and unmatched native attributes stay source-backed. Do not add raw-value, appearance, helper/error, required, readonly or new size APIs.
- The bound value is the formatted string, including mask literals.
- v3 honors inherited BindValueEvent: onchange default, explicit oninput for live editing. This differs from old standalone 2.x effective oninput; document BindValueEvent="oninput" when retaining old timing. DateField/TimeField forward this selector.
- The regex-like parser is deliberately bounded. Current grammar supports anchors, literals, \d \D \w \W \s \S, character classes, dot, groups, alternatives, ?, *, + and bounded repetition. It is not a full .NET Regex implementation. Unsupported constructs must fail closed; preserve the parser's length/repetition/path/path-length/group-depth/time limits.
- Preserve native selection/clipboard. A literal entered at its expected position is consumed once, not duplicated. Keep UTF-16 source-to-formatted selection mapping for insert/paste/selection replacement; literal-aware Backspace/Delete and invalid rollback are contract behavior.
- Reuse TextField selection helpers. Do not break the existing four-argument setTextSelection(element,start,end,direction) call signature; MaskedField also requires the value-synchronizing overload.
- EditContext and BluentFieldInvalid cascade produce one authoritative aria-invalid=true; consumers still compose visible Label and link help/error with aria-describedby.
- RTL outer flow and LTR identifier are independent. Digit conversions remain explicit opt-ins.
- #418 owns global token vocabulary. Consume only existing shared Field/style primitives until aliases are approved.
- Do not claim OS IME, native High Contrast, physical keyboard, or spoken screen-reader acceptance from browser/Chromium AX smoke.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    Push-Location src/Bluent.UI.Scripts; npm run build; Pop-Location
    node --check scripts/quality/probe_v3_maskedfield.mjs
    pwsh -NoProfile -File scripts/quality/run_v3_maskedfield.ps1 -Mode WebAssembly -Browser Chrome
    pwsh -NoProfile -File scripts/quality/run_v3_maskedfield.ps1 -Mode WebAssembly -Browser Edge
    pwsh -NoProfile -File scripts/quality/run_v3_maskedfield.ps1 -Mode InteractiveServer -Browser Chrome
    pwsh -NoProfile -File scripts/quality/run_v3_maskedfield.ps1 -Mode InteractiveServer -Browser Edge
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_markdown_links.py

Treat build, .NET tests, browser/AX, Penpot visual review, native OS contrast and spoken AT as separate evidence. Verify all four reports on the exact final source head; each must have failures=[], errors=[] and networkFailures=[].

## Migration and branch isolation

- No intentional public API addition for raw value; Value remains formatted string.
- Behavior/timing change: old standalone effective oninput becomes inherited onchange by default. Explicitly set BindValueEvent="oninput" to retain live updates.
- See [migration impact M27](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
- Never merge to stable Dev/main, publish NuGet or deploy from this task. Keep Project #5 in **Review** while PR #571 awaits maintainer acceptance; move to Done only after the accepted PR merges into `bluent-v3`.
