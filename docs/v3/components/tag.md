# Tag — v3 component record

> **Unreleased v3 implementation for Issue [#447](https://github.com/vrassouli/Bluent/issues/447).** This record describes the isolated v3/issue-447-tag task branch targeting bluent-v3. It is not a released NuGet API. For existing 2.x consumers, the [2.x Tag reference](../../components/tag.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/TagComponent/ |
| Style | src/Bluent.UI/Styles/Components/_tag.scss |
| Localization | src/Bluent.UI/Components/TagComponent/Resources/ (en, fa-IR) |
| Demo | /components/tags — src/Bluent.UI.Demo.Pages/Pages/Components/Tags.razor |
| Renderer tests | tests/RegexSampleGeneratorTest/TagRenderSemanticsTests.cs |
| Issue / branch | [#447](https://github.com/vrassouli/Bluent/issues/447) / v3/issue-447-tag |
| Integration target | bluent-v3 only |
| Design source | Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 69 2d867da4-b22b-803b-8009-07cc76a3daf6 |
| Design boards | Anatomy/API 2d867da4-b22b-803b-8009-07cc76cc35e0; visual states/themes 2d867da4-b22b-803b-8009-07cc7a6aa29e; accessibility/RTL 2d867da4-b22b-803b-8009-07cc81141161 |
| Design maturity | Three editable AI-reviewed proposal boards, exported and visually inspected. No independent human signature or pixel-diff certification is claimed. |

See the [design and API contract](../design/TAG-DESIGN-AND-API-CONTRACT.md) for the decision record and Fluent 2 crosswalk.

## Purpose and Fluent 2 model

A Tag represents a value a person selected, such as a recipient, filter or category. It is not a generic status badge.

Fluent 2 distinguishes:
- **Tag:** informational selected value, optionally dismissible. When dismissible, hover/focus apply to the whole Tag.
- **InteractionTag:** adds a primary action to the selected value; optional dismissal remains the secondary action.

Bluent preserves its existing OnClick API. With OnClick and Dismissable together, the component follows the InteractionTag split-action model. OnClick by itself remains a compatible primary-action extension; Dismissable by itself uses one native dismiss button over the entire Tag.

Reference: [Fluent 2 Tag guidance](https://fluent2.microsoft.design/components/web/react/core/tag/usage).

## Source-backed public API

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Title | string | Required | Visible label; text uses dir="auto" |
| Icon | IconDefinition? | null | Optional leading icon; decorative to assistive technology |
| Dismissable | bool | false | Enables the dismiss action |
| OnClick | EventCallback | Unassigned | Optional primary action |
| OnDismiss | EventCallback | Unassigned | Notifies the consumer that dismissal was requested; does not remove or mutate the item |
| DismissButtonAriaLabel | string? | null | Additive contextual accessible-name override for dismissal |

IconDefinition is a typed icon from Bluent.UI.Icons, not an arbitrary CSS string.

### Inherited surface

Tag derives from BluentUiComponentBase / BluentComponentBase. The root also supports:
- Id (computed when not supplied), Class, Style, and unmatched AdditionalAttributes.
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, and DisplayTooltipArrow.
- Shared state refresh and asynchronous disposal of the inherited tooltip registration lifecycle.

Native HTML attributes such as disabled, aria-*, data-*, and tabindex pass through AdditionalAttributes. The task adds no new service, JavaScript module, child-content slot, selection binding, or form-field contract.

## Native semantics and action matrix

| OnClick | Dismissable | Rendered semantics | Focus order |
|---|---:|---|---|
| no | false | Static informational div with text | No tab stop by default |
| yes | false | One native button for the primary action | One native focus stop |
| no | true | One native button for the entire dismissible Tag; visible dismiss glyph is decorative | One native focus stop |
| yes | true | Root div containing two sibling native buttons: primary and dismiss | Primary then dismiss |

The two buttons in an InteractionTag are never nested. Native buttons provide Enter/Space activation. No custom keyboard event layer is added.

### Dismissal naming and callback ownership

- The dismissal button's accessible name and title default to a localized Dismiss {Title} string.
- English and Persian (fa-IR) resources are included.
- DismissButtonAriaLabel wins when non-blank.
- The dismiss glyph and optional leading icon are aria-hidden.
- OnDismiss is a request/callback only. The parent owns the selected-value collection and decides whether to remove the Tag.
- When a native disabled attribute is passed, the available action button(s) are natively disabled and their callbacks are not invoked.

### Tooltip focus

A static or split-action root receives tabindex="0" when Tooltip/TooltipContent is configured, unless the caller supplies a tabindex. A single-action native Tag is already focusable and does not receive an extra root tab stop. The shared Bluent tooltip host must be present in the consumer application.

## Visual and layout contract

- One Medium density, 32px baseline; no public Size, Color, Appearance, Shape, selected/toggled, or pressed-state parameter is introduced.
- The optional leading icon is 16px and does not replace the visible text.
- The dismiss action has a 32px target segment; in a dismissible Tag it is a visual cue inside the single native button.
- Content wraps; it is not truncated. Intrinsic width is constrained by its container.
- Styles use the existing theme variables and CSS logical properties for inline padding/borders.
- Hover and pressed feedback apply only to actual action controls. :focus-visible uses the existing Bluent focus bridge rather than introducing a new global token.
- Dark theme, browser forced-colors and prefers-reduced-motion fallbacks are defined locally. These CSS accommodations are not native OS contrast or assistive-technology certification.

## Verified consumer examples

The runnable shared demo route is /components/tags. It demonstrates all four API combinations, icon, Tooltip, disabled, custom dismiss name, long/wrapping text, LTR and Persian RTL. It uses actual current source parameters.

    @using Bluent.UI.Components
    @using Bluent.UI.Icons

    <Tag Title="Open" />
    <Tag Title="Status: Open" Dismissable OnDismiss="HandleDismiss" />
    <Tag Title="Open details" OnClick="HandlePrimaryAction" />
    <Tag Title="Assigned to me"
         OnClick="HandlePrimaryAction"
         Dismissable
         OnDismiss="HandleDismiss"
         DismissButtonAriaLabel="Remove assigned filter" />

HandleDismiss must update the owning collection in the consuming application when removal is intended.

## Fluent 2 crosswalk and deliberate boundaries

| Fluent 2 concept | Bluent v3 implementation | Boundary |
|---|---|---|
| Static Tag | Static text container | No selected state or implicit action |
| Dismissible Tag | One native dismiss button for the whole Tag | Caller owns collection mutation |
| InteractionTag | Primary and dismiss sibling buttons | Dismiss is secondary; no nested controls |
| Tag text | Title | Required plain text; wraps instead of truncating |
| Leading icon | IconDefinition? | Decorative; visible text remains required |
| Tag size tiers | One 32px Medium density | Additional sizes are not part of #447 |
| Overflow Tag | Not implemented | A consumer can compose a separate InteractionTag, but no overflow API is claimed |
| Tag picker | Not implemented | Input, filtering, selection and Backspace behavior belong to a separate composite |

OnClick without dismissal is retained as a Bluent compatibility extension. No TagGroup, TagPicker, counter/count binding, @bind-Selected, live-region announcement, custom keyboard navigation, or automatic deletion is implemented.

## Validation ledger

| Evidence | Command / environment | Result |
|---|---|---|
| Bluent.UI Release build | dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror | Passed; 0 warnings / 0 errors |
| Demo.Pages Release build | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | Passed; 0 warnings / 0 errors |
| Demo.SSR Release build | dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror | Passed; 0 warnings / 0 errors |
| Focused HtmlRenderer tests | TagRenderSemanticsTests | 16/16 passed |
| Full solution Release build | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | Passed; 0 warnings / 0 errors |
| Full solution tests | dotnet test Bluent.sln --configuration Release --no-build | 403/403 passed |
| Compiled CLR API contract | v3_compiled_inventory --check-contracts and test_v3_compiled_contract.py | PASS; 14/14 contract tests; exactly one additive Tag property; 814 component properties / 198 methods |
| Real browser matrix | Chrome/Edge × WebAssembly/InteractiveServer | 28/28 per cell; 112/112 total |
| Documentation contract | check_v3_docs_contract.py | 0 findings |
| Skill contract | check_v3_skill_contract.py | 0 errors |
| Markdown links | check_markdown_links.py | 285 Markdown files; 0 broken links |
| Browser runtime | Four reports in docs/v3/quality/evidence/issue-447/ | 0 uncaught JS errors, console errors or application network failures; cleanup remaining=0 in every run |
| Native Windows Contrast Themes / spoken screen reader | Not run | Not claimed |
| Exact-head hosted CI | No PR exists yet | Pending PR creation and CI |

### Browser acceptance details

Each of the four browser cells verifies the same 28 assertions against current source:
- static, dismiss-only, primary-only and combined InteractionTag native element semantics; no nested controls;
- localized dismiss accessible name and explicit DismissButtonAriaLabel override;
- inherited AdditionalAttributes, native disabled behavior and tooltip focus-target rules;
- Tooltip opening through actual Tab focus and pointer hover;
- actual pointer callbacks, native Enter/Space activation, and exactly-once callback counts;
- Chromium accessibility-tree button roles/names, Persian dir=auto/RTL, long-text wrapping and no horizontal overflow at 320px;
- browser-emulated forced-colors and reduced-motion media path, plus no unexpected runtime/network errors.

Retained PNGs contain desktop and 320px captures for Chrome/Edge × WebAssembly/InteractiveServer. JSON reports are the assertion source of truth. Browser-emulated Forced Colors is not native Windows Contrast Themes; Chromium accessibility-tree snapshots do not establish spoken Narrator/NVDA/VoiceOver acceptance.
## 2.x → v3 impact

Existing 2.x source, NuGet packages, CSS assets, and docs/components/tag.md are unchanged by this isolated branch.

| Change | Classification | Consumer impact |
|---|---|---|
| DismissButtonAriaLabel | Additive | Optional contextual naming override; existing callers need no changes |
| Dismissible Tag root semantics | DOM/behavior refinement | One native button for whole dismissible Tag, rather than relying on an unlabeled icon-only action |
| InteractionTag split-action semantics | DOM/behavior refinement | Primary and dismiss controls are separate native sibling buttons |
| OnDismiss lifecycle | Preserved | Consumer continues to own collection removal |
| Theme/RTL/responsive styles | Internal implementation | Private descendant selectors may need review; public API is unchanged |
| Localized dismissal names | Additive accessibility behavior | English/Persian fallback when no explicit override is passed |

No existing parameter is removed or renamed. No stable v3 NuGet release, Dev/main merge, package publication, or deployment is part of #447. The additive CLR parameter is pinned in the canonical public-component-contracts.json snapshot and tested by test_v3_compiled_contract.py. See [migration impact M34](../design/MIGRATION-IMPACT-LEDGER.md#m34--tag-fluent-model-dismissal-semantics-and-accessibility-issue-447-unreleased).

## Acceptance boundary

The implementation, documentation and source-level tests are in progress on the task branch. The Penpot boards are editable and reviewed as proposals, not independently signed off. Broader Component Lab acceptance remains separate under #421 (18 representative pilots / 66 candidate families / 0 fully accepted families at its last recorded maintainer update). Do not mark #447 Done until its own demo/browser/migration/CI and delegated design-review requirements are met and its accepted PR is merged into bluent-v3.
