# Bluent v3 MaskedField — implementation record (merged; unreleased)

> **Status:** PR [#571](https://github.com/vrassouli/Bluent/pull/571) merged into bluent-v3; Issue #440 is closed / Project #5 Done. This is not a released package/API. The existing 2.x [MaskedField reference](../../components/masked-field.md) remains authoritative for released consumers.

## Identity and provenance

| Item | Value |
|---|---|
| Issue / Epic | #440 / #416 |
| Task branch | v3/issue-440-maskedfield → bluent-v3 |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/MaskedFieldComponent/ |
| Shared styles | src/Bluent.UI/Styles/Components/_field.scss and _text-field.scss |
| Shared selection helper | src/Bluent.UI.Scripts/src/TextField/TextField.ts |
| Showcase | /components/masked-fields |
| Interactive probes | /compatibility/maskedfield-probe and /compatibility/maskedfield-server |
| Browser runner | scripts/quality/run_v3_maskedfield.ps1 |
| Browser probe | scripts/quality/probe_v3_maskedfield.mjs |
| Design file | Bluent v3 Design System, Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000 |
| Design page | 63 · MaskedField · Fluent Input behavior & design contract · #440 |
| Design boards | Anatomy/states 72d836a2-c8f7-8026-8009-03f9f05794e5; editing/value 72d836a2-c8f7-8026-8009-03f9f414a05e; accessibility/locale/themes 72d836a2-c8f7-8026-8009-03f9f41c454a |

The three Penpot boards are editable native shapes and are labelled **AI REVIEWED · V3 PROPOSAL**. This records the delegated engineering/design review only; it is not independent maintainer sign-off or approval of the global #418 token foundation.

## Public and inherited API

MaskedField remains a native text input backed by the normal Blazor InputBase<string?> contract through the Bluent field bases.

### Direct parameters

| Parameter | Type | Required/default | Contract |
|---|---|---|---|
| Mask | string | Required | Bounded regex-like mask expression. Unsupported grammar is rejected during parameter processing. |
| AsciiDigits | bool | false | Explicitly normalizes Persian and Arabic-Indic digits to ASCII. |
| ArabicToPersianConversion | bool | false | Explicitly applies the existing Arabic character-to-Persian conversion. |

### Inherited members

| Member | Origin | Contract |
|---|---|---|
| Value, ValueChanged, ValueExpression | InputBase<string?> | Standard @bind-Value; the bound value is the formatted string, including mask literals. |
| EditContext, FieldIdentifier, NameAttributeValue | InputBase<string?> | Native field identity, validation notifications and form name semantics. |
| AdditionalAttributes | InputBase<string?> | Native attributes such as id, name, disabled, readonly, autocomplete, aria-* and data-* are forwarded to the input. |
| StartAddon, EndAddon | BluentFieldComponentBase<string?> | Optional leading/trailing render-fragment slots. |
| Size | BluentFieldComponentBase<string?> | FieldSize.Small, FieldSize.Medium (default) and FieldSize.Large. |
| BindValueEvent | BluentFieldComponentBase<string?> | onchange by default; explicit oninput enables live formatted updates. |
| Class, Style | Bluent input/field bases | Applied through the shared field wrapper. |

There is no raw-value parameter, custom value type, appearance API, helper/error parameter, required parameter, or new size enum. Consumers supply the associated label and readable helper/validation content.

## Value and event semantics

Value and ValueChanged carry the formatted string, not the unformatted digit sequence. For example, a phone mask binds 0912-345-6789.

The v3 component now honors the inherited BindValueEvent selector:

- Default: onchange. The input retains the user's transient text while editing; the mask is validated/formatted and committed when the change event fires (normally on blur).
- Live editing: set BindValueEvent="oninput" to format and bind on every input event.
- Only oninput and onchange are accepted. Other event names fail clearly.

**2.x migration note:** the previous standalone MaskedField implementation effectively used oninput even though it inherited BindValueEvent. The v3 default is the shared field-base onchange default. Consumers that depend on the old live-update timing must explicitly set BindValueEvent="oninput". DateField and TimeField forward their own inherited BindValueEvent to the nested MaskedField so a consumer can select the same timing at the wrapper level.

Valid partial prefixes remain editable and may show the next expected literal. Invalid characters or edits that cannot be reconciled are rolled back to the last accepted formatted value without changing the bound model. External Value and Mask changes are re-evaluated against the new mask.

## Supported mask grammar

MaskedField intentionally implements a bounded regex-like grammar; it does not promise full System.Text.RegularExpressions compatibility.

| Construct | Meaning |
|---|---|
| ^, $ | Optional start/end anchors. |
| Literal characters | Unescaped ordinary characters are fixed format literals. |
| \d, \D, \w, \W, \s, \S | One matching character using the corresponding .NET character class. |
| [abc], [0-9], [^0-9] | One character in a .NET-compatible character class. |
| . | One character matching the .NET dot class. |
| (...), (?:...) | Capturing/non-capturing groups; capture values are not exposed. |
| a\|b | Alternatives, including alternatives inside groups. |
| ?, *, + | Optional, zero-or-more, one-or-more repetitions, bounded by the implementation's maximum expansion. |
| {n}, {n,m}, {n,} | Bounded repetition. Open upper bounds are capped by the implementation limit. |
| \-, \. and escaped punctuation | Literal punctuation. |

Safety/complexity limits: mask length at most 512 characters; at most 64 repetitions per quantified atom; no more than 256 expanded paths; path length at most 256 tokens; group nesting at most 16; .NET matcher timeout 100 ms. Lazy/stacked quantifiers, lookarounds, backreferences, Unicode property escapes and other unsupported alphanumeric escapes are rejected. Do not assume an unlisted .NET regex feature works.

## Editing, caret and selection

- The component renders a native input[type=text]; browser text selection, clipboard and keyboard input stay native.
- Format literals are fixed anchors. Typing a literal already present at the expected position consumes the typed copy once instead of duplicating it.
- Insertions, replacing selected ranges, paste and formatting map the source selection offsets into formatted UTF-16 offsets and restore the caret after render.
- Backspace/Delete over a format literal target the neighboring editable character; moving literals are reconciled back to their canonical mask positions.
- A failed edit restores the last accepted formatted value and a bounded selection position.
- The shared TextField selection module records native beforeinput/input selection metadata and removes its listeners on disposal. Its legacy four-argument setTextSelection(element, start, end, direction) signature remains supported; MaskedField uses the additional value-synchronizing overload to handle Blazor DOM diff cases.

## Validation, accessibility and directionality

- The native textbox retains textbox semantics and the consumer owns an explicitly associated visible label.
- EditContext errors and the BluentFieldInvalid cascade contribute to one authoritative native aria-invalid="true" value and the shared invalid wrapper state.
- Helper and validation text remain consumer-owned. Connect them to the input with aria-describedby; MaskedField does not invent a helper/error message parameter.
- Direction of the surrounding page/label and direction of the identifier are separate decisions. For RTL pages that contain numeric/LTR identifiers, consumers may set dir="ltr" on the native field.
- AsciiDigits and ArabicToPersianConversion are explicit transforms; culture alone does not silently select a conversion mode.
- Disabled, readonly and autocomplete remain native HTML attributes.

The browser matrix verifies DOM and Chromium's accessibility tree naming/description. It does **not** certify spoken Narrator/NVDA/VoiceOver output, native Windows High Contrast/OS forced-colors presentation, physical keyboard-layout behavior, or composition-based OS IME lifecycle. No blanket WCAG conformance claim is made.

## Verified consumer examples

    @using Bluent.UI.Components

    <Label Text="Mobile number" for="mobile-number" />
    <MaskedField Mask="^09\d{2}-\d{3}-\d{4}$"
                 @bind-Value="Model.Phone"
                 BindValueEvent="oninput"
                 id="mobile-number"
                 aria-describedby="mobile-number-help" />
    <p id="mobile-number-help">Enter 11 digits.</p>

Default onchange binding:

    <Label Text="Postal code" for="postal-code" />
    <MaskedField Mask="^\d{3}-\d{2}$"
                 @bind-Value="Model.PostalCode"
                 id="postal-code" />

The canonical showcase at /components/masked-fields covers phone and postal masks, alternatives, escaped literals, size variants, addons, disabled state, EditForm validation and RTL/LTR composition.

## Verification and evidence

| Evidence | Command/fixture | Current result |
|---|---|---|
| Mask parser/value/render tests | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~MaskedField | 32/32 focused tests; full Release solution test suite also passes 306/306. |
| Demo page compile | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror | 0 warnings, 0 errors after adding the TextField shared-helper regression fixture. |
| JS bundle | npm run build in src/Bluent.UI.Scripts | ESM and Global bundles compiled successfully. |
| Chrome WebAssembly | run_v3_maskedfield.ps1 -Mode WebAssembly -Browser Chrome | 22/22; zero console/runtime exceptions and failed network requests. |
| Edge WebAssembly | run_v3_maskedfield.ps1 -Mode WebAssembly -Browser Edge | 22/22; zero console/runtime exceptions and failed network requests. |
| Chrome InteractiveServer | run_v3_maskedfield.ps1 -Mode InteractiveServer -Browser Chrome | 22/22; production-published isolated source copy; zero console/runtime exceptions and failed network requests. |
| Edge InteractiveServer | run_v3_maskedfield.ps1 -Mode InteractiveServer -Browser Edge | 22/22 on the refreshed probe, including the shared TextField helper regression; zero console/runtime exceptions and failed network requests. |

JSON and showcase PNG evidence are retained under docs/v3/quality/evidence/BLUENT-MASKEDFIELD-*. The production InteractiveServer runner builds from an isolated temporary source copy so the existing developer SSR process/output stays untouched.

### Acceptance still open

- Complete exact-head hosted CI and final independent review/maintainer acceptance.
- Run the complete .NET test suite and final Release builds after all changes.
- Complete the docs/Skills/migration source-link checks and exact-head hosted CI.
- Obtain independent review/maintainer acceptance; the Penpot page is AI REVIEWED under delegated review, not represented as independent human approval.
- Native OS contrast, spoken assistive technology and OS IME composition evidence remain out of scope/not claimed here.

The existing 2.x MaskedField reference remains the consumer authority for released packages. This page describes only this unreleased v3 task branch.
