# Avatar — v3 component record

> **Unreleased v3 implementation for Issue [#446](https://github.com/vrassouli/Bluent/issues/446).** This record documents the source currently on the isolated v3/issue-446-avatar branch, targeting bluent-v3 only. It is not a released NuGet API. For existing 2.x consumers, the [2.x Avatar reference](../../components/avatar.md) remains authoritative.

## Identity and provenance

| Field | Record |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/AvatarComponent/ |
| Style | src/Bluent.UI/Styles/Components/_avatar.scss |
| Demo | /components/avatars — src/Bluent.UI.Demo.Pages/Pages/Components/Avatars.razor |
| Renderer tests | tests/RegexSampleGeneratorTest/AvatarRenderSemanticsTests.cs |
| Issue / branch | [#446](https://github.com/vrassouli/Bluent/issues/446) / v3/issue-446-avatar |
| Integration target | bluent-v3 only |
| Design source | Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 68 a83e5da0-ea5e-8019-8009-07add3ecfeae |
| Design boards | Anatomy/API a83e5da0-ea5e-8019-8009-07ae059b8903; size/shape/fallback a83e5da0-ea5e-8019-8009-07ae4894cab3; accessibility/theme/RTL a83e5da0-ea5e-8019-8009-07ae50084a3f |
| Design status | Three editable boards accepted through delegated engineering/product review. No separate human signature or pixel-diff certification is claimed. |

See the [design and API contract](../design/AVATAR-DESIGN-AND-API-CONTRACT.md) for the full Fluent 2 crosswalk and accepted decisions.

## Basic usage

    @using Bluent.UI.Components
    @using Bluent.UI.Icons

    <Avatar Name="Vahid Rassouli" />
    <Avatar Initials="VR" />
    <Avatar Name="Ada Lovelace" ImageSource="/images/ada.jpg" />
    <Avatar Icon="@FluentIcons.People" aria-label="People directory" />

## Public API

| Parameter | CLR type | Default | Contract |
|---|---|---|---|
| Name | string? | null | Identity text and fallback initials source; used as the default accessible name |
| Initials | string? | null | Explicit initials take precedence over name-derived initials |
| ImageSource | string? | null | Optional image; one visible identity layer at a time |
| Icon | IconDefinition? | null | Optional typed icon used after initials are unavailable |
| InitialsSeparator | string? | null | Correctly spelled separator inserted between displayed initials |
| InitialsSeperator | string? | null | Obsolete compatibility alias; InitialsSeparator wins when both are set |
| AutoColor | bool | false | Deterministically derives the legacy palette from initials |
| Color | ColorPalette? | null | Explicit palette; wins over AutoColor |
| Size | AvatarSize | Size32 | Size16, Size20, Size24, Size28, Size32, Size36, Size40, Size48, Size56, Size64, Size72, Size96, Size120, Size128 |
| Shape | AvatarShape | Circle | Circle for people; Square for groups/teams |
| OnClick | EventCallback | empty | Makes the root a native button and invokes the callback |
| Popover | cascading Popover? | null | Registers the Avatar as the Popover trigger |

The typed Icon parameter uses IconDefinition from Bluent.UI.Icons; it is not a string CSS-class parameter. No ChildContent, Presence, Activity, count, or badge-slot parameter is introduced.

### Inherited surface

The root inherits common Id, Class, Style and AdditionalAttributes plus tooltip parameters and lifecycle from BluentUiComponentBase / BluentComponentBase:

- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.
- Id, Class, Style, unmatched HTML/ARIA/data attributes, SetStateHasChanged() and the base asynchronous disposal lifecycle.

The component does not add a JS module or independent service.

## Content priority and image failure

Exactly one identity representation is rendered at a time:

1. A configured image while it loads successfully.
2. Explicit Initials, otherwise initials derived from the first character of each non-empty name token.
3. The typed Icon.
4. A neutral empty-person marker.

If the image fails, the component records that failure in Blazor state and renders the next available fallback. When ImageSource changes, the failure state resets and the new image is attempted. The root dimensions and identity semantics remain stable. The image has alt="" and aria-hidden="true"; it is not announced separately from the root.

Explicit initials still win over name-derived initials. The previous deterministic AutoColor calculation is preserved. An explicit Color wins over AutoColor.

## Accessibility and interaction

### Accessible name

The root accessible-name precedence is:

1. Caller-supplied aria-labelledby (retained as the naming relationship).
2. Caller-supplied aria-label.
3. Name.
4. Displayed Initials.

When none is available, a static Avatar is decorative and its root is hidden from the accessibility tree. Its inner image/icon/empty marker is decorative too.

An interactive Avatar must have an accessible name. If OnClick or a cascading Popover makes it interactive and no name can be resolved, the component throws an InvalidOperationException rather than rendering an unnamed control. Icon-only actions should supply aria-label or aria-labelledby.

### Static versus interactive root

- Static Avatar renders a div; it is not a control and is not in the tab order by default.
- A named static Avatar with the inherited Tooltip configured receives tabindex="0" so the focus-triggered tooltip can be reached by keyboard. A caller-supplied tabindex takes precedence.
- OnClick or a cascading Popover renders a native button type="button". Native Enter and Space activation are used; no synthetic role="button" or manual key handler is added.
- The native button gets a visible :focus-visible ring. The caller may still provide native button attributes such as disabled, and the callback is suppressed when disabled.
- Caller-provided role, type, aria-label and aria-hidden do not override component-owned root semantics. Caller aria-labelledby, id, class, style, data-* and other non-conflicting attributes remain available.

The Popover lifecycle continues to use the shared Popover trigger contract; Avatar does not implement an independent overlay or focus trap.

## Shape, size and visual behavior

| Axis | Supported values | Behavior |
|---|---|---|
| Shape | Circle / Square | Circle is the person presentation; Square is the group/team presentation |
| Size | 16 / 20 / 24 / 28 / 32 / 36 / 40 / 48 / 56 / 64 / 72 / 96 / 120 / 128 | All legacy size enums are retained; default is 32 |
| Color | Existing ColorPalette values | Existing theme classes are retained; explicit Color wins |
| AutoColor | true / false | Deterministic from initials; no new global color tokens |
| Content | Image / Initials / Icon / Empty | Mutually exclusive visible representation with deterministic fallback |

The stylesheet uses existing theme variables, logical direction handling, a focus-visible style and a forced-colors system-color boundary. No new global or semantic token names are introduced; #418 remains the owner of token and palette approval. Presence and activity are separate status concepts and remain outside Avatar's public API. A host may compose a status indicator around the Avatar, but any tiny status marker needs text or an accessible companion elsewhere.

## Fluent 2 crosswalk

| Concern | Fluent 2 direction | Bluent v3 disposition |
|---|---|---|
| Person/group shape | Circular people, square group avatars | Existing Circle/Square enum retained and documented with these roles |
| Content | Image, initials or icon | One visible identity layer and explicit fallback chain |
| Presence | Separate status indicator | Host composition; no Avatar-specific Presence API |
| Activity ring | Separate visual status | Deferred from base Avatar |
| Accessibility | Meaningful root name; decorative nested content | Root owns name; inner image and icon are hidden |
| Interaction | Avatar is not automatically a control | Native button only for OnClick/Popover |

Fluent React and Fluent Web Components are related references, not identical APIs. Bluent keeps its existing palette, AutoColor and Popover extension boundary.

## 2.x → v3 impact

The existing 2.x API spelling InitialsSeperator remains accepted as an obsolete alias; new code should use InitialsSeparator. Image rendering changes from simultaneous CSS-stacked layers and inline onerror hiding to a single Blazor-owned fallback chain. A static named avatar now exposes an image-like accessible name; interactive avatars now render native buttons and require an accessible name. Code querying the old clickable div or depending on simultaneous image/icon/initials layers must be updated. These changes are confined to the unreleased bluent-v3 task branch; no released 2.x source/package or design asset is modified.

See [migration impact M33](../design/MIGRATION-IMPACT-LEDGER.md#m33--avatar-content-fallback-and-native-interaction-issue-446).

## Current verification

| Evidence | Command / environment | Result |
|---|---|---|
| Avatar HtmlRenderer semantics | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AvatarRenderSemanticsTests | **15/15 passed** |
| Demo.Pages Release build | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror | **0 warnings / 0 errors** |
| Component Sass | npm run build:scss in src/Bluent.UI | Compiled successfully; existing Sass @import/Bootstrap deprecation warnings remain |
| Penpot design | Export of all three page-68 boards | Exported and visually inspected; no pixel-diff or independent human sign-off claimed |
| Full solution Release build | dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | 0 warnings / 0 errors |
| Full solution test suite | dotnet test Bluent.sln --configuration Release --no-build | 387/387 passed |
| Real Chrome/Edge x WebAssembly/InteractiveServer | Four actual browser cells; each covers content/ARIA, image failure, all sizes, Tooltip, native OnClick/Enter/Space, Popover surface, RTL, AX tree, forced colors and 320px reflow | **80/80 passed (20 per cell)** |
| Native OS contrast and spoken screen-reader output | Not run | Not claimed |

This evidence distinguishes render semantics, compilation, Sass generation, design artifact inspection and runtime/AT checks. None substitutes for another. The component remains unreleased until the v3 integration process is complete.
