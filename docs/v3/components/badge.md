# Badge — v3 component record

> **Merged into bluent-v3 via [PR #582](https://github.com/vrassouli/Bluent/pull/582); unreleased.** Issue [#445](https://github.com/vrassouli/Bluent/issues/445) is closed / Project #5 Done. It is not a released NuGet API. For existing 2.x consumers, the [2.x Badge reference](../../components/badge.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/BadgeComponent/ |
| Style | src/Bluent.UI/Styles/Components/_badge.scss |
| Demo | /components/badges — src/Bluent.UI.Demo.Pages/Pages/Components/Badges.razor |
| Issue / branch | [#445](https://github.com/vrassouli/Bluent/issues/445) / v3/issue-445-badge |
| Integration target | bluent-v3 only |
| Design source | Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 67 a442c1f7-df34-80df-8009-075e82cc7deb |
| Design boards | Anatomy/API a442c1f7-df34-80df-8009-075f257d8efc; variants a442c1f7-df34-80df-8009-075f28707445; accessibility/RTL a442c1f7-df34-80df-8009-075f3c9d42e3 |
| Design status | Three editable AI-reviewed proposal boards; qualitative visual inspection and delegated technical review recorded; **not independently human-approved and no pixel-diff certification claimed** |

See the [design and API contract](../design/BADGE-DESIGN-AND-API-CONTRACT.md) for the source-to-design decisions and crosswalk.

## Source-backed public API

Badge is a compact, display-only status/category marker. Its direct parameters are:

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Appearance | BadgeAppearance | Filled | Filled, Ghost, Outlined, Tint |
| Size | BadgeSize | Medium | Tiny, ExtraSmall, Small, Medium, Large, ExtraLarge |
| Shape | BadgeShape | Circular | Square, Rounded, Circular |
| Color | BadgeColor | Brand | Brand, Danger, Important, Informative, Sever, Subtle, Success, Warning, Severe |
| Icon | IconDefinition? | null | Optional icon rendered before the text |
| Text | string? | null | Plain display text |
| DropShadow | bool | false | Applies the static badge shadow |
| AnimateShadow | bool | false | Adds the shadow pulse only when DropShadow is also true |

IconDefinition is from Bluent.UI.Icons; it is a typed icon value, not a CSS class string. Its source can be CSS, trusted SVG, or an image according to IconDefinition.

### Inherited surface

The root also inherits common component inputs and lifecycle from BluentUiComponentBase / BluentComponentBase:

- Id, Class, Style, and unmatched AdditionalAttributes.
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, and DisplayTooltipArrow.
- SetStateHasChanged() and asynchronous disposal for the shared tooltip registration lifecycle.

There is no Badge-specific Value, ValueChanged, @bind-Value, ChildContent, event callback, or service dependency. Do not infer a counter API from a text sample such as +9.

### Compatibility note: Sever and Severe

Sever is the existing enum member and is retained, with its existing ordinal and .sever CSS class. Severe is an additive canonical spelling with a new enum ordinal and .severe class. Both names render their corresponding class; both classes share the existing Severe color treatment. This is a source-compatible additive enum extension, not a rename. Do not remove Sever in this v3 task.

## DOM, semantics and interaction

The component renders a root div.bui-badge, an optional Icon, and a .text wrapper. The icon is marked aria-hidden="true" because Badge text or the surrounding context supplies its meaning; the text wrapper uses dir="auto" so mixed Persian/English labels resolve their own writing direction.

- A Badge without a tooltip remains a non-focusable visual marker. It has no implicit role, tabindex, aria-live, keyboard activation or click behavior.
- When Tooltip or TooltipContent is supplied, the root receives tabindex="0" so the inherited tooltip service's focus trigger can be reached by keyboard. A consumer-supplied tabindex takes precedence, including a deliberate negative value.
- AdditionalAttributes continue to pass through to the root, including host-owned aria-label, aria-labelledby, role, data-* and other HTML attributes.
- An icon-only or dot-only Badge has no text-derived accessible name. The host must supply an accessible name or adjacent explanatory content when the information is meaningful.
- A Badge is not itself a button, link, form field or live announcement. When used inside a Button, the Button owns the action and its accessible name.
- Tiny and ExtraSmall are dot-like visual sizes; text is not expected to fit those fixed dimensions. A static string such as +9 is only display text; no count, overflow, showZero, or announcement behavior is implemented.

Tooltip keyboard focus is conditional rather than making every Badge a tab stop. The inherited tooltip container/host still has to be present in the consuming app.

## Appearance and style contract

| Axis | Supported values | Implementation |
|---|---|---|
| Appearance | Filled / Ghost / Outlined / Tint | Existing .filled, .ghost, .outlined, .tint selectors |
| Size | Tiny / ExtraSmall / Small / Medium / Large / ExtraLarge | Kebaberized size class |
| Shape | Square / Rounded / Circular | Square and Rounded override the base circular radius |
| Color | Brand / Danger / Important / Informative / Severe / Subtle / Success / Warning | Theme-backed background and foreground declarations; legacy Sever alias uses the same Severe treatment |
| Shadow | DropShadow / AnimateShadow | Static shadow persists; pulse requires both flags |

### Motion

AnimateShadow uses the existing badge-pulse-shadow animation. Under prefers-reduced-motion: reduce, that animation is disabled while the static shadow remains. No transform, flashing, or layout movement is introduced.

### Color and contrast boundary

The Danger background token exists, but the merged #418 opt-in bridge deliberately excludes a general Danger text foreground; Badge Danger remains a family-owned contrast/design gap. This change does not invent a foreground color or claim a verified contrast ratio for Danger text. Until Badge’s family-owned Danger text foreground is separately resolved and contrast-verified, avoid using Danger for meaningful text that depends on the unsupported foreground. The demo uses Informative for the Button-attached example and discloses this limitation. The live playground and color gallery render Danger only as an aria-hidden dot-only swatch without text or icon because the required Danger text foreground is not part of the shared opt-in bridge.

No new global token, semantic color alias, package dependency, or JS interop was added. The CSS continues to consume the existing component/theme variables.

## Fluent 2 crosswalk

This is a conceptual mapping, not an assertion that Fluent React and Fluent Web Components share one implementation or identical API names.

| Bluent API | Fluent 2 concept | Difference retained |
|---|---|---|
| Filled / Ghost / Outlined / Tint | Filled / Ghost / Outline / Tint | Bluent keeps its public Outlined spelling |
| Square / Rounded / Circular | Square / Rounded / Circular | Same visual axis |
| Six Bluent sizes | Small / Medium / Large scale | Bluent preserves its existing density tiers |
| Brand / Danger / Important / Informative / Severe / Subtle / Success / Warning | Semantic Badge colors | Bluent keeps its legacy color vocabulary and Sever compatibility alias |
| DropShadow / AnimateShadow | No direct generic Badge equivalent | Bluent-only extensions |
| Static text +9 | Not CounterBadge behavior | A distinct Fluent CounterBadge contract is not implied |

Do not add CounterBadge, count/overflow parameters or live-region behavior under this issue; those are a separate product API decision.

## Demo and validation

The runnable shared demo route is /components/badges. It includes a live parameter playground, variant galleries, shadow/reduced-motion explanation, a keyboard-reachable Tooltip example, and Button composition through the Button Badge render-fragment parameter.

| Evidence | Command / environment | Result |
|---|---|---|
| Focused HtmlRenderer semantics | `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --no-build --filter FullyQualifiedName~BadgeRenderSemanticsTests` | **9/9 passed** |
| Full solution Release build | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | **0 warnings / 0 errors** |
| Full solution tests | `dotnet test Bluent.sln --configuration Release --no-restore --no-build` | **372/372 passed** |
| Browser runtime matrix | Chrome / Edge × WebAssembly / production-published InteractiveServer; `scripts/quality/run_v3_badge.ps1` | **15/15 per cell; 60/60 total** |
| Browser visual evidence | `docs/v3/quality/evidence/issue-445/` | Eight real-browser PNGs (desktop 1440px and mobile 320px per cell) plus four JSON result reports |
| Documentation / Skills / links | `check_v3_docs_contract.py`, `check_v3_skill_contract.py`, `check_markdown_links.py` | **0 docs findings; 0 Skill errors; 280 Markdown files / 0 broken local links** |
| Browser JavaScript syntax / whitespace | `node --check scripts/quality/probe_v3_badge.mjs`; `git diff --check` | Passed |
| Native OS Contrast Themes / NVDA / Narrator / VoiceOver | Not run on this host | Not claimed; see limitations below |

The browser matrix verifies the shared demo and 27 rendered Badge specimens, live Appearance binding, Tooltip focusability and actual browser focus, decorative icon semantics, `dir=auto` with Persian RTL text, Button composition in Chromium's accessibility tree, normal/reduced-motion computed styles, a 320px no-overflow viewport, and absence of uncaught browser/console/network errors. These are browser-runtime and Chromium accessibility-tree observations, not native OS contrast or spoken assistive-technology certification. Badge has no culture-dependent formatting or parsing API; Persian directionality is the applicable locale-sensitive case and is covered. The Penpot page is an editable AI-reviewed design proposal; the screenshots are implementation evidence, not independent design-review approval or pixel-diff certification.

## 2.x → v3 impact

No existing released 2.x package, source branch, CSS asset, or consumer reference is changed by this task branch. The new Severe enum name is additive and preserves Sever; reduced-motion and tooltip focus behavior are source-level v3 improvements; the optional icon's CLR type remains IconDefinition?. The v3 work targets only the unreleased `bluent-v3` line through PR #582; it is not published as a stable NuGet API. See [migration impact M32](../design/MIGRATION-IMPACT-LEDGER.md#m32--badge-semantics-compatibility-and-motion-issue-445-implementation-complete-unreleased).

## Retained browser artifacts

- [Chrome / WebAssembly desktop](../quality/evidence/issue-445/chrome-webassembly-desktop.png) · [320px](../quality/evidence/issue-445/chrome-webassembly-mobile-320.png) · [JSON](../quality/evidence/issue-445/chrome-webassembly.json)
- [Edge / WebAssembly desktop](../quality/evidence/issue-445/edge-webassembly-desktop.png) · [320px](../quality/evidence/issue-445/edge-webassembly-mobile-320.png) · [JSON](../quality/evidence/issue-445/edge-webassembly.json)
- [Chrome / InteractiveServer desktop](../quality/evidence/issue-445/chrome-server-desktop.png) · [320px](../quality/evidence/issue-445/chrome-server-mobile-320.png) · [JSON](../quality/evidence/issue-445/chrome-server.json)
- [Edge / InteractiveServer desktop](../quality/evidence/issue-445/edge-server-desktop.png) · [320px](../quality/evidence/issue-445/edge-server-mobile-320.png) · [JSON](../quality/evidence/issue-445/edge-server.json)

## Acceptance boundary

Implementation, source/API inventory, local Release/test gates, demo, browser evidence, migration/docs/Skill coverage, exact-head hosted CI and the PR integration path into unreleased `bluent-v3` are complete for #445. Native OS contrast themes and spoken screen-reader output were not run and are not claimed; the qualitative Penpot review is not a pixel-diff certification. The broader #421 Component Lab completion and #418 token approval remain separate foundation issues. No stable package, release, merge into Dev/main, or deployment is implied.
