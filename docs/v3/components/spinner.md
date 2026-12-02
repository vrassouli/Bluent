# Spinner — v3 component record

> **Unreleased v3 implementation for Issue [#448](https://github.com/vrassouli/Bluent/issues/448).** Work is isolated to v3/issue-448-spinner and targets bluent-v3. This is not a released NuGet API. For existing 2.x consumers, the [2.x Spinner reference](../../components/spinner.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/SpinnerComponent/ |
| Style | src/Bluent.UI/Styles/Components/_spinner.scss |
| Demo | /components/spinners — src/Bluent.UI.Demo.Pages/Pages/Components/Spinners.razor |
| Renderer tests | tests/RegexSampleGeneratorTest/SpinnerRenderSemanticsTests.cs |
| Browser probe | scripts/quality/run_v3_spinner.ps1 and scripts/quality/probe_v3_spinner.mjs |
| InteractiveServer fixture | /compatibility/spinners-server — src/Bluent.UI.Demo.SSR/Components/Pages/SpinnerServerProbe.razor |
| Issue / branch | [#448](https://github.com/vrassouli/Bluent/issues/448) / v3/issue-448-spinner |
| Integration target | bluent-v3 only |
| Design source | Owned Penpot file Bluent v3 Design System, page 70, id f430d751-d0e0-8079-8009-08f1562f887e |
| Design boards | Anatomy/API f430d751-d0e0-8079-8009-08f156601ddf; sizes/layout f430d751-d0e0-8079-8009-08f1589a805d; accessibility/motion f430d751-d0e0-8079-8009-08f15cc1c001 |

See the [design and API contract](../design/SPINNER-DESIGN-AND-API-CONTRACT.md) for decisions and detailed Penpot provenance.

## Source-backed public API

Spinner is a CSS-driven, indeterminate activity indicator. Its direct public parameters are:

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Appearance | SpinnerAppearance | Primary | Primary, Inverted |
| LabelPosition | SpinnerLabelPosition | Below | Before, After, Above, Below |
| Size | SpinnerSize | Medium | ExtraTiny, Tiny, ExtraSmall, Small, Medium, Large, ExtraLarge, Huge |
| Label | string? | null | Optional visible status description |

All eight existing diameters are preserved: 16, 20, 24, 28, 32, 36, 40 and 44 px.

### Inherited surface

The root inherits Id, Class, Style, unmatched AdditionalAttributes and shared Tooltip inputs/lifecycle from BluentUiComponentBase. These inherited capabilities do not turn Spinner into an interactive control.

## DOM, semantics and interaction

With a non-empty Label, the root exposes role="status" and an aria-labelledby reference to the visible label span. The ring is hidden from the accessibility tree. The label element is a span, not a native form label. No redundant aria-live is added because status already supplies polite live-region semantics.

When Label is null, empty or whitespace-only, the ring is decorative and hidden from assistive technology. Spinner does not create an empty status, live region or aria-busy attribute. The host must supply its own status message when an unlabeled indicator represents an operation that needs to be announced.

The host owns the operation and its busy region. Set aria-busy="true" on the content being updated when appropriate, then clear it when the operation completes. Spinner does not mark the whole page busy.

Spinner is non-interactive: no tab stop, focus state, click handler, keyboard command, cancellation or completion callback is provided.

## Appearance and layout

| Axis | Values | Behavior |
|---|---|---|
| Appearance | Primary / Inverted | Token-driven foreground and track; Inverted is intended for a compatible branded surface |
| Size | Eight existing values | 16–44 px ring diameter |
| Label position | Before / After / Above / Below | Logical flex placement; Below is the default |
| Motion | Normal / reduced | Rotation is replaced by a stable partial ring under prefers-reduced-motion |
| Contrast | Normal / forced colors | Forced-colors uses system Canvas, CanvasText and Highlight colors |
| Direction | LTR / RTL | Logical layout; label text uses dir="auto" |

No component-specific global tokens or new theme parameters are introduced.

## Usage

### Labelled operation

    @using Bluent.UI.Components

    <section aria-busy="true">
        <Spinner Label="Saving changes" />
    </section>

The visible label also names the status region. The host owns aria-busy on the content region being updated.

### Unlabelled visual with host-owned announcement

    <div role="status">
        <Spinner />
        <span class="visually-hidden">Loading payment history</span>
    </div>

This keeps the Spinner decorative and lets the host provide the announcement text. Do not add a second status/live region around a labelled Spinner unless a distinct host-level announcement is actually required.

### Inverted appearance

    <div style="background-color: var(--colorBrandBackgroundStatic);">
        <Spinner Appearance="SpinnerAppearance.Inverted"
                 Label="Loading account details" />
    </div>

The host is responsible for choosing a surface that provides adequate contrast.

### Size and label position

    <Spinner Size="SpinnerSize.Large"
             LabelPosition="SpinnerLabelPosition.After"
             Label="Refreshing records" />

## Choosing Spinner or ProgressBar

Use Spinner when the operation's completion amount is unknown. Use ProgressBar when the application has a measurable value. Do not use Spinner as a percentage indicator or an operation timeout.

## Migration impact

This task preserves the current direct Spinner parameters, enum members, defaults and inherited component base. No source migration is required for existing v3 branch consumers. The new visible-label status semantics and CSS fallbacks are DOM/style behavior changes; test consumer selectors that depend on the internal .spinner / .tail descendants. Existing 2.x source, assets, packages and docs/components/spinner.md are unchanged.

## Verification and evidence

- Focused HtmlRenderer contract tests: **6/6 passed**.
- Full Release solution build: **0 warnings / 0 errors**.
- Full Release solution tests: **409/409 passed**.
- v3 documentation and Skill contracts: **0 findings / 0 errors**; their regression suites: **28/28 passed**.
- Sass compilation and component CSS bundling completed; the WebAssembly Demo.Pages Release build passed with **0 warnings / 0 errors**.
- Local browser matrix: **Chrome and Edge × WebAssembly and production-published InteractiveServer; 12/12 assertions per cell, 48/48 total**. Each cell checks labelled/unlabelled semantics, Chromium accessibility-tree name, all eight sizes, four positions, both appearances, reduced-motion, browser-emulated forced-colors, RTL layout, 320px overflow, dark-theme context and absence of unexpected console/HTTP/runtime errors.
- Four JSON result reports and twenty PNG captures are retained under [issue-448 browser evidence report](../quality/evidence/issue-448/README.md). Run the repeatable runner with PowerShell: pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Chrome -Mode WebAssembly (also run the Chrome Server, Edge WebAssembly and Edge Server variants).
- Browser-emulated forced-colors does **not** certify native Windows Contrast Themes. Native OS contrast and spoken Narrator/NVDA/VoiceOver output were not tested. The Penpot design decision is delegated engineering/product review, not an independent human sign-off or pixel-diff certification.
- Exact-head hosted GitHub Actions are pending the task PR.

The issue remains In progress until the branch is pushed, its bluent-v3 PR is created, and exact-head CI and review criteria are satisfied. No released 2.x API/package or deployment is changed.
