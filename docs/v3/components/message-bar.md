# MessageBar — Bluent v3

> **Maturity:** implementation complete and squash-merged into `bluent-v3` via [PR #622](https://github.com/vrassouli/Bluent/pull/622) as `4b28922728c138b7129d84ab16e55c70c7e8819a` on 2026-12-11. Issue #471 is closed and Project #5 Status is Done. This remains unreleased v3 work; the existing [2.x MessageBar reference](../../components/message-bar.md) remains authoritative for released packages.

## Identity

| Field | Value |
| --- | --- |
| Family | MessageBar |
| Issue | [#471](https://github.com/vrassouli/Bluent/issues/471) |
| Package / namespace | **Bluent.UI** / **Bluent.UI.Components** |
| Source | **src/Bluent.UI/Components/MessageBarComponent/** |
| Styles | **src/Bluent.UI/Styles/Components/_message-bar.scss** |
| Demo | **/components/message-bars** — **src/Bluent.UI.Demo.Pages/Pages/Components/MessageBars.razor** |
| Focused renderer tests | **tests/RegexSampleGeneratorTest/MessageBarRenderSemanticsTests.cs** |
| Design | [Bluent v3 Design System — MessageBar](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-426) |
| Migration | [M59](../design/MIGRATION-IMPACT-LEDGER.md#m59--messagebar-471) |

## Purpose and Fluent 2 mapping

MessageBar is persistent, contextual feedback that belongs near the content or workflow it describes. Use it for information, warnings, failures and successful completion that must remain visible. Use Toast for transient feedback that does not need to remain attached to the current content.

The v3 visual proposal maps the existing MessageBarType values to Fluent 2 status roles:

| Bluent type | Intent | Live-region role |
| --- | --- | --- |
| **Default** | Neutral | **status** (polite) |
| **Information** | Info | **status** (polite) |
| **Success** | Success | **status** (polite) |
| **Warning** | Warning | **alert** (assertive) |
| **Danger** | Danger / Error | **alert** (assertive) |

Warning and Danger are assertive because they communicate urgency. Do not mark routine Information or Success messages as alerts.

## Public API inventory

The implementation retains the current direct public surface and adds one optional localized dismissal-name override, backed by built-in English and Persian resources:

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| **Type** | MessageBarType | Default | Selects neutral, information, success, warning or danger intent. |
| **Dismissed** | bool | false | Controls the component's hidden state. A changed incoming value is authoritative. |
| **DismissedChanged** | EventCallback<bool> | — | Receives true for the default internal dismissal path. |
| **Dismissable** | bool | false | Shows the dismiss button. |
| **DismissButtonLabel** | string? | null | Optional accessible-name override. When omitted or blank, Bluent uses its English or Persian localized resource. |
| **ChildContent** | RenderFragment? | null | Message content. Keep it concise; a heading and supporting text may be composed here. |
| **Actions** | RenderFragment? | null | Optional action controls, rendered outside the message live region. |
| **Multiline** | bool | false | Selects the stacked message/action layout. |
| **OnDismiss** | EventCallback | — | Existing override callback. When supplied, the parent owns the visibility transition. |
| **Icon** | IconDefinition? | null | Optional replacement for the intent icon. |

The existing enum values remain **Default**, **Warning**, **Danger**, **Success** and **Information**. The component also inherits **Id**, **Class**, **Style**, **AdditionalAttributes**, **Tooltip**, **TooltipContent**, **TooltipPlacement**, **TooltipAppearance** and **DisplayTooltipArrow** from its Bluent base.

There is no MessageBar-owned JavaScript module, overlay, portal, timer, service or additional disposal contract. The inherited Bluent base retains ownership of its existing tooltip lifecycle.

## Dismissal state

- The component synchronizes external Dismissed transitions in both directions. An incoming value that changes from the last received parameter value is authoritative; this allows a parent to hide and reopen the same component instance.
- A local dismiss remains effective when the parent re-renders with the same unchanged Dismissed value.
- With no OnDismiss handler, the component hides itself and invokes DismissedChanged(true).
- With OnDismiss supplied, the callback retains its existing override semantics. The component does not also hide itself or invoke DismissedChanged; the parent must update its own visibility state.

## Accessible composition

The message body alone receives the live-region role and aria-atomic="true". The decorative icon has aria-hidden="true". The Dismiss button and supplied Actions remain siblings of the live region so their labels and interactive controls are not swept into assertive announcements.

The Dismiss button uses a Bluent Button with a built-in English/Persian accessible name. Consumers may override it with DismissButtonLabel. Preserve its native button keyboard behavior; no custom arrow-key model, focus trap or programmatic focus theft is introduced.

## Styling, themes, RTL and responsive behavior

The component uses the existing Fluent semantic theme variables: neutral surface/stroke/foreground, and the Success, Info, Warning and Danger status families. CSS uses logical inline/block padding, grid layout, wrapping action content and a narrow-screen reflow at 480px. The forced-colors rule uses system Canvas/CanvasText colors and retains a visible boundary.

The Figma proposal was structurally and visually audited against the implementation under the user\u0027s explicit delegation on 2026-12-11. The Component Set contains five intents × two themes × two layout forms (20 surface variants). Dismissible and Actions remain independent options rather than additional variant axes. The Figma Starter file limit requires Light and Dark tokens to be stored in separate single-mode collections.

## Minimal consumer example

~~~razor
@using Bluent.UI.Components

<MessageBar Type="MessageBarType.Warning"
            Dismissable
            DismissButtonLabel="Dismiss warning"
            @bind-Dismissed="_warningDismissed">
    <ChildContent>
        <strong>Review required.</strong>
        Some profile details are incomplete.
    </ChildContent>
    <Actions>
        <Button Text="Review profile" Size="ButtonSize.Small" OnClick="ReviewProfile" />
    </Actions>
</MessageBar>

@code {
    private bool _warningDismissed;

    private void ReviewProfile()
    {
        // Navigate to or reveal the affected workflow.
    }
}
~~~

Follow the canonical [getting started](../README.md) pages for application registration and asset loading. The CSS source is included in the existing Bluent.UI component stylesheet; MessageBar introduces no separate JS or static asset.

## Known limitations and verification boundaries

- Focused HtmlRenderer tests prove rendered roles, DOM ownership boundaries, dismissal parameter transitions, callback precedence, accessible naming and the Persian fa-IR fallback. Chrome and Edge production-published InteractiveServer probes each passed 11/11 assertions for role semantics, controlled dismissal, parent-owned OnDismiss, named dismiss buttons, keyboard-generated Tab/focus rings, RTL 320px layout, light/dark theme changes and browser-emulated Forced Colors. A native Windows High Contrast Black Edge/InteractiveServer probe passed 9/9 assertions; see the evidence log.
- The editable Figma fallback was accepted after delegated technical/design parity review. The neutral glyph remains a Figma placeholder; the implementation uses FluentIcons.Alert. This is not an independent third-party designer signature or automated pixel-diff certification.
- Native Windows High Contrast Black is verified; High Contrast White was not reliably activated on this host and is not claimed. Spoken Narrator/NVDA/VoiceOver acceptance is not claimed.
- The initial full-solution build used stale restore assets and reported an NU1903 advisory against 10.0.7. Running dotnet restore Bluent.sln refreshed assets to the existing SSR project reference 10.0.16; the subsequent full Release build passed with 0 warnings and 0 errors. No dependency source change or warning suppression was needed.

## Verification record

| Evidence | Command / result |
| --- | --- |
| Focused renderer tests | dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MessageBarRenderSemanticsTests — **10/10 passed** |
| SCSS | npm run build:scss --prefix src/Bluent.UI — passed; upstream Sass/Bootstrap deprecation warnings only |
| Bluent.UI build | dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror — **0 warnings / 0 errors** |
| Demo.Pages build | dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror — **0 warnings / 0 errors** |
| Compiled CLR contract | python scripts/quality/test_v3_compiled_contract.py -v — **21/21 passed**; canonical inventory now 140 component types / 827 properties / 201 methods |
| Release NuGet pack | Bluent.UI.1.0.0.nupkg — 54 entries; assembly, README, packaged component CSS, and fa-IR/Bluent.UI.resources.dll present. **Not published.** |
| Full solution build | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` — **0 warnings / 0 errors** on merged Accordion + MessageBar sources |
| Browser / native accessibility | Chrome 11/11; Edge 11/11; native High Contrast Black 9/9. See `docs/v3/quality/evidence/issue-471/README.md`. | Spoken NVDA/Narrator/VoiceOver and White scheme are not claimed. |

## Combined v3 validation after syncing the latest base

- Full solution Release build: **0 warnings / 0 errors**.
- Full solution tests: **567/567 passed, 0 failed, 0 skipped** (includes Accordion #469 and MessageBar #471).
- Compiled CLR contract regression: **21/21**; additive API ledger regression: **8/8**; combined inventory: 140 types / 827 properties / 201 methods.
- Documentation contract: 0 findings; Skills contract: 0 errors; Markdown links: 373 files, 0 broken.
- Local Chrome and Edge InteractiveServer MessageBar parity: 11/11 each; Native Windows High Contrast Black: 9/9. No High Contrast White, spoken screen-reader or pixel-diff certification is claimed.

## Combined validation after syncing the latest v3 base

- Full solution Release build: **0 warnings / 0 errors**; full solution tests: **567/567 passed, 0 failed, 0 skipped** (includes Accordion #469 and MessageBar #471).
- Compiled CLR contract regression: **21/21**; additive API ledger regression: **8/8**; canonical combined inventory: 140 component types / 827 properties / 201 methods.
- Documentation contract: 0 findings; Skills contract: 0 errors; Markdown links: 373 files, 0 broken.
- Local Chrome/Edge InteractiveServer MessageBar parity: 11/11 each; native Windows High Contrast Black: 9/9. No High Contrast White, spoken-screen-reader or pixel-diff certification is claimed.
