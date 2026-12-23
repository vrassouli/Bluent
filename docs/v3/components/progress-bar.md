# ProgressBar — Bluent v3 component record

> Integrated into the unreleased v3 line. Issue #449 is closed; PR [#587](https://github.com/vrassouli/Bluent/pull/587) was squash-merged into `bluent-v3` on 2026-12-05 as `b946a66c422f557b09ecc751cdb6dc0bfcb23d78`. ProgressBar remains unreleased until the separate Bluent v3 release decision; the existing [2.x reference](../../components/progress-bar.md) remains authoritative for released consumers.

## Identity

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/ProgressBarComponent/ |
| Styles | src/Bluent.UI/Styles/Components/_progress-bar.scss |
| Demo | /components/progress-bars — src/Bluent.UI.Demo.Pages/Pages/Components/ProgressBars.razor |
| Tests | tests/RegexSampleGeneratorTest/ProgressBarTests.cs |
| Design | Owned Penpot file Bluent v3 Design System, Page 71 |
| Branch / integration | v3/issue-449-progressbar → bluent-v3 |

See the [design/API contract](../design/PROGRESSBAR-DESIGN-AND-API-CONTRACT.md).

## Public API retained

| Parameter | Type | Default | Contract |
|---|---|---|---|
| Value | float | 0 | Determinate percentage, clamped to 0–100; NaN maps to 0. |
| Message | string? | null | Optional visible task description and accessible name. |
| Icon | IconDefinition? | null | Decorative when used with the visible message. |
| Color | ProgressBarColor | Brand | Brand, Success, Warning, Error. |
| Size | ProgressBarSize | Small | Small (2 px) or Large (4 px). |
| Indeterminate | bool | false | Unknown completion; omits aria-valuenow and percentage width. |

The inherited Id, Class, Style, AdditionalAttributes and shared Tooltip surface remain with BluentUiComponentBase. No new operation, binding, callback, delay, busy, overlay, cancellation or completion API is introduced. Icon renders only alongside a non-empty Message and is always decorative (aria-hidden=true).

## DOM, accessibility and behavior

The root exposes role=progressbar, aria-valuemin=0 and aria-valuemax=100.

- A non-empty visible Message names the bar via aria-labelledby to a stable message element ID derived from the component Id. Whitespace-only messages are absent.
- Without a visible Message, the consumer must provide aria-label or aria-labelledby through AdditionalAttributes.
- Determinate aria-valuenow and CSS width use the same clamped value and CultureInfo.InvariantCulture.
- NaN maps to 0; positive and negative infinity clamp to 100 and 0 respectively.
- Indeterminate omits aria-valuenow and inline percentage width, even if Value is populated.
- Optional Icon is aria-hidden=true. The component is informational, not interactive: no tabindex, focus ring, hover/pressed state, pointer action or keyboard handler.
- The host owns the operation lifecycle, task outcome text, live announcements and aria-busy on the region being updated. ProgressBar is not a live region and does not mark the page busy.
- A value of 100 is not proof of success; communicate completion or failure explicitly.

## Visual and responsive behavior

| Axis | Contract |
|---|---|
| Size / color | Existing Small/Large and Brand/Success/Warning/Error retained. |
| Direction | Determinate fill starts at inline-start; indeterminate motion reverses in RTL. |
| Width | Parent-controlled full inline width; long messages wrap. |
| Reduced motion | Determinate transition disabled; indeterminate segment moves once then rests. |
| Forced colors | Canvas track, CanvasText boundary and Highlight fill. |
| Theme | Existing theme tokens only; no global token or new theme API. |

## Usage

    @using Bluent.UI.Components
    <ProgressBar Value="68" Message="Uploading project files" />
    <ProgressBar Indeterminate Message="Preparing report…" />
    <ProgressBar Value="42" aria-label="Database synchronization progress" />

The first two examples use the visible message as the accessible name. The third supplies aria-label. The consumer owns aria-busy and any separate status announcements.

## Demo and local verification

The /components/progress-bars page has a live value/color/size/indeterminate playground, color and size galleries, indeterminate behavior, Persian RTL examples and accessibility guidance. The Penpot state matrix uses the same 68% value across Brand, Success, Warning and Error to make the semantic color comparison fair; dark-theme rendering is a theme-token example, not an Inverted variant.

- Focused HtmlRenderer tests: **17/17**.
- Bluent.UI Release build with -warnaserror: **0 warnings / 0 errors**.
- Bluent.UI.Demo.Pages Release build with -warnaserror: **0 warnings / 0 errors**.
- Sass compilation and CSS bundling completed, with existing Sass deprecation notices from the repository/dependency chain.
- Full Release solution build: **0 warnings / 0 errors**; full solution tests: **425/425**.
- Chrome/Edge × WebAssembly/production-published InteractiveServer: **48/48 browser assertions** (12 per cell), with four JSON reports and twenty PNG captures under docs/v3/quality/evidence/issue-449/.
- Browser-emulated reduced motion and forced-colors, RTL, Chromium accessibility-tree semantics and 320 px layout passed. Native OS contrast and spoken assistive-technology checks are not claimed. Exact-head hosted CI on implementation head bb7a0765f48232912b02afa294cec6504d45c98c passed 13/13 workflows and 56/56 check runs; the design-review documentation follow-up is re-running CI on its new head.

Renderer tests and compilation are not browser, native OS or screen-reader acceptance.

## 2.x migration boundary

The six direct parameters, enum members and defaults are unchanged. Invariant-culture CSS formatting is retained. DOM changes add progress range semantics and a visible-message naming relationship. Consumers depending on private descendant markup should recheck selectors. No 2.x docs, source or package is changed.

Issue #449 is closed and PR #587 was squash-merged into `bluent-v3` on 2026-12-05 as `b946a66c422f557b09ecc751cdb6dc0bfcb23d78`. Penpot Page 71 boards are AI REVIEWED · DESIGN ACCEPTED after live PNG export inspection; this is delegated AI design acceptance, not a human sign-off. No automated pixel-diff, native OS contrast or spoken screen-reader acceptance is claimed. ProgressBar remains part of the unreleased v3 line until the separate v3 release decision.
