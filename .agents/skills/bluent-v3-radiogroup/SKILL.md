# Bluent v3 RadioGroup — #436 task handoff

> **Merged into bluent-v3 via PR #566; not a released v3 API.** Issue #436 and Project #5 are Done. The three Page 59 boards are AI REVIEWED under delegated review; native spoken AT remains unverified.

## Retrieval order

1. [Canonical v3 RadioGroup implementation record](../../../docs/v3/components/radio-group.md) for exact API, native semantics, local tests and known limits.
2. [Design/API decision record](../../../docs/v3/design/RADIOGROUP-DESIGN-AND-API-CONTRACT.md) for Penpot traceability, attribute ownership and deliberate native HTML choice.
3. [Issue #436](https://github.com/vrassouli/Bluent/issues/436) is closed / Project #5 Done; PR #566 is merged into `bluent-v3` and records acceptance/merge provenance.
4. Owned Bluent v3 Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, Page 59 (0125a79e-69b2-807f-8008-f726bd56fcc7); the three boards 0125a79e-69b2-807f-8008-f726bd61b423, 0125a79e-69b2-807f-8008-f726c1464f5d and 0125a79e-69b2-807f-8008-f726c665a5cf were originally DRAFT and are now visibly AI REVIEWED after delegated technical review on 2026-11-19.
5. Source: src/Bluent.UI/Components/RadioGroupComponent/, src/Bluent.UI/Styles/Components/_radio.scss and _radio-group.scss.
6. Runnable showcase: src/Bluent.UI.Demo.Pages/Pages/Components/Radios.razor, route /components/radios; published Server fixture src/Bluent.UI.Demo.SSR/Components/Pages/RadioInteractiveServerProbe.razor.
7. Regression/browser proof: tests/RegexSampleGeneratorTest/RadioGroupRenderSemanticsTests.cs, scripts/quality/check_v3_radiogroup_contract.py, scripts/quality/run_v3_radiogroup.ps1 and scripts/quality/probe_v3_radiogroup.mjs.

## Source-backed API rules

- RadioGroup<TValue> inherits BluentInputComponentBase<TValue?>; its direct API is only ChildContent, Label, ItemsLabelPosition (After/Before) and Orientation (Horizontal/Vertical).
- Radio<TValue> has required Value and optional Label; it must be nested under a matching typed RadioGroup<TValue>.
- Preserve inherited Value, ValueChanged, ValueExpression, EditContext, Class and Style.
- The group renders native fieldset/legend. No extra role=radiogroup is added.
- A non-empty group Label supplies the visible legend. Without one, the consumer must provide aria-label or aria-labelledby. Each option still needs its own accessible name.
- One native name is shared by all options in a group: explicit group unmatched name, then InputBase.NameAttributeValue for a bound value expression, then generated group Id for an unbound group.
- Native type, name, value, checked, generated id and tabindex are component-owned. Preserve other non-conflicting attributes, including disabled, aria-*, data-* and title.
- EditContext.OnValidationStateChanged subscription is synchronized as context changes and removed on disposal. Children rerender aria-invalid when validation messages change.
- Keep browser-owned keyboard behavior. Do not add custom JavaScript unless a real browser test demonstrates a required native behavior that fails.
- The visual indicator is itself a second native `label.indicator[for]` with `aria-hidden="true"`; the readable caption is a separate `.option-label[for]`. Preserve this association so the visible circle activates the native radio in both Before and After layouts.
- Do not invent Size, Appearance, HelperText, ErrorMessage, Required, public Name, keyboard-mode or ARIA-role parameters. Do not consume the merged #418 opt-in token aliases unless RadioGroup is explicitly migrated through the consumer contract.

## Verification

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~RadioGroupRenderSemanticsTests
python scripts/quality/check_v3_radiogroup_contract.py
python -m unittest discover -s scripts/quality -p 'test_v3_radiogroup_contract.py' -v
dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj -c Debug --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
~~~

The current four-cell local real-browser baseline is **26/26 per cell (104/104 total)**. This covers browser AX, native Tab/Arrow/Space, disabled skipping, pointer binding, EditContext and native form submission, RTL, forced-colors emulation and 320px reflow. Forced-colors emulation is not native Windows Contrast Themes. A native Windows 11 Pro 28000 High Contrast White smoke check and Windows UIA tree inspection are now recorded in `docs/v3/quality/evidence/BLUENT-RADIOGROUP-WINDOWS-NATIVE.md` with PNG evidence; original OS flags were restored. Narrator was launched, but spoken output was not independently verified. Chromium AX/UIA tree semantics are not spoken screen-reader acceptance. See JSON/PNG reports under docs/v3/quality/evidence/.

## Ownership and finish rule

#436 is **Done**: PR #566 was squash-merged into `bluent-v3` at `d23c17893e70efc0a1d2da95fec2c2f785e06770` on 2026-11-19; Issue #436 is closed and GitHub Project #5 Status is Done. The three Penpot boards and source/API crosswalk are AI REVIEWED following the user's explicit delegation; this is not human maintainer sign-off. Exact-head RadioGroup source/evidence and browser matrix pass 4/4; Component Lab also passes 4/4. The wider compatibility workflow has an independent Button (#428) menu/Tab focus failure, outside this task. Narrator/NVDA/VoiceOver spoken output remains unverified; do not claim screen-reader speech certification. #418 owns global token vocabulary and #421's wider ledger remains separate. No stable Dev/main/2.x change, package publication, release or deployment was made.
