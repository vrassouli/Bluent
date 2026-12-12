# Toast v3 — transient workflow feedback (#470)

> **Merged into `bluent-v3` via PR #623 · unreleased.** Merge commit: `691304109420bb5f9d0c57c3e0be05bfc1f8dc08`. This page records the source-backed implementation now integrated into the Bluent v3 development line. It is not a stable package/API announcement. Released 2.x consumers must continue using the existing [Toast reference](../../components/toast.md) and their installed package version. The linked Figma boards are AI-reviewed and accepted for implementation under delegated task review; this is not an independent human designer signature or pixel-diff certification.

## Identity and maturity

| Field | Value |
| --- | --- |
| Package | `Bluent.UI` |
| Component namespace | `Bluent.UI.Components` |
| Service namespace | `Bluent.UI.Services.Abstractions` |
| Main service | `IToastService` |
| Direct component | `Toast` |
| Task | [Issue #470](https://github.com/vrassouli/Bluent/issues/470) |
| Integration | [PR #623](https://github.com/vrassouli/Bluent/pull/623) → `bluent-v3` (merged 2026-12-12) |
| Showcase | `/components/toasts` — `src/Bluent.UI.Demo.Pages/Pages/Components/Toasts.razor` |
| Tests | `tests/RegexSampleGeneratorTest/ToastRenderSemanticsTests.cs` |
| Design maturity | AI REVIEWED · DESIGN ACCEPTED for implementation; pixel-parity and independent human review are not claimed |

## Setup and service use

Register Bluent services and render one shared container in the active interactive layout:

```csharp
builder.Services.AddBluentUI();
```

```razor
@using Bluent.UI.Components
@using Bluent.UI.Services.Abstractions

<Containers />
```

`IToastService` is the normal consumer entry point. The string overload builds the standard title/message content:

```razor
@inject IToastService ToastService

<Button Text="Save" OnClick="Save" />

@code {
    private async Task Save()
    {
        // Persist the changes first.
        await ToastService.ShowAsync("Changes saved", config => config
            .SetMessage("Your updates are available.")
            .SetIntend(ToastIntend.Success)
            .SetDismissTitle("Dismiss")
            .SetDuration(6000)
            .SetPlace(ToastPlacement.BottomEnd));
    }
}
```

The returned `Task<dynamic?>` completes when the toast closes, times out, is evicted by the stack limit, or its container is disposed. Standard success/error feedback does not require awaiting the result; await only when the close result is part of the workflow.

## Public service API

The three source-declared overloads are:

```csharp
Task<dynamic?> ShowAsync(RenderFragment content, ToastConfiguration? config = null);
Task<dynamic?> ShowAsync(string title, Action<ToastConfigurator>? config = null);
Task<dynamic?> ShowAsync<TContent>(
    ToastConfiguration? config = null,
    IEnumerable<KeyValuePair<string, object?>>? parameters = null)
    where TContent : ComponentBase;
```

Use the string/configurator overload for the standard content; use `RenderFragment` or `TContent` for application-owned custom content. The shared `Containers` component is required for service-created toasts. Without an active subscriber, `ShowAsync` now completes immediately with `null` rather than returning a task that can never finish.

### `ToastConfigurator`

| Method | Effect |
| --- | --- |
| `SetMessage(string?)` | Sets the standard message below the title. |
| `SetIntend(ToastIntend)` | Selects the standard icon and announcement urgency. |
| `SetDismissTitle(string?)` | Adds a dismiss action with the supplied accessible name; `null`/empty omits it. |
| `SetDuration(int?)` | Sets the automatic-dismiss delay in milliseconds; `null` disables it. |
| `SetPlace(ToastPlacement)` | Selects one of the six stack placements. |

The spelling `SetPlace` and type name `ToastIntend` are the current source API; do not substitute `SetPlacement` or `ToastIntent`.

### `ToastConfiguration`

The public configuration surface contains `Duration` and `Placement`. Its constructor is `ToastConfiguration(int? duration = 2500, ToastPlacement placement = ToastPlacement.BottomEnd)`. A `null` duration disables automatic dismissal. `ToastIntend` is deliberately not exposed as a public configuration property: the standard string overload carries the configurator's intent internally; custom-component and `RenderFragment` overloads use `ToastIntend.None` / polite status by default unless their own content or existing root attributes provide additional semantics.

## Component surface

`Toast` declares these component parameters:

| Parameter | Type | Default / behavior |
| --- | --- | --- |
| `ChildContent` | `RenderFragment?` | Content rendered inside the toast surface. |
| `Duration` | `int?` | `2500` milliseconds; `null` disables automatic dismissal. |
| `Placement` | `ToastPlacement` | `BottomEnd`; used by the shared stack host. |
| `OnClose` | `EventCallback<dynamic?>` | Invoked once after the hide animation completes. |

The component also exposes `Close(dynamic? result = null)`. A close result is passed to `OnClose`; the service resolves its returned task with that same result. Timer timeout and standard dismiss action close with `null`.

`Toast` inherits common root members from `BluentUiComponentBase` / `BluentComponentBase`, including `Id`, `Class`, `Style`, `AdditionalAttributes`, and the shared Tooltip parameters (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`). There is no toast-specific `Size`, `Shape`, `Appearance`, `Variant`, `Progress`, `ActionContent` or `@bind` parameter.
The direct component parameter surface remains the existing `ChildContent`, `Duration`, `Placement`, and `OnClose`; #470 does **not** add a public `Intend` parameter. The standard string-service overload retains intent privately in its internal configuration and the container projects the corresponding `role` / `aria-live` values through the already-inherited `AdditionalAttributes`. A standalone `Toast` defaults to `status` / `polite`; callers can override those root attributes through the existing `AdditionalAttributes` dictionary.

## Supported intent and placement values

`ToastIntend` has exactly five values: `None`, `Success`, `Info`, `Warning`, `Error`. It is used by `ToastConfigurator.SetIntend`; it is not a new public `Toast` component parameter or `ToastConfiguration` property.

`ToastPlacement` has exactly six values: `TopStart`, `TopCenter`, `TopEnd`, `BottomStart`, `BottomCenter`, `BottomEnd`. Start/end are logical inline positions and mirror in RTL. Center remains horizontally centered.

## Announcement, keyboard and lifecycle behavior

The shared container pre-renders **24 stable polite live-region slots**: four slots for each of the six placements. The slot associated with a Toast is retained until that Toast closes or is evicted. This keeps the live-region node present before its text changes and prevents surviving Toasts from moving to another live region when a neighboring Toast closes.

| Intent | Where its announcement is exposed | Root semantics |
| --- | --- | --- |
| `None` | Inside its pre-mounted slot status region | `role=presentation`; no root `aria-live` / `aria-atomic` |
| `Info` | Inside its pre-mounted slot status region | `role=presentation`; no root `aria-live` / `aria-atomic` |
| `Success` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |
| `Warning` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |
| `Error` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |

Each slot status region is `role=status`, `aria-live=polite`, `aria-atomic=true`. Urgent Toasts are rendered beside (not inside) that region, so their text is not observed by both a polite parent and an assertive child. This is important: each message must be announced once, at the intended urgency. A standalone `Toast` rendered outside `ToastContainer` retains its default root `status` / `polite` / `atomic=true` behavior. Existing callers can still override root attributes through the inherited `AdditionalAttributes` dictionary.

The default dismiss action is a keyboard-operable Bluent `Link` rendered as a button when no `Href` is supplied; its text is the caller-provided `DismissTitle`. It does not trap focus, move focus, or create modal behavior. Custom content owns the semantics and accessible names of its own interactive controls; avoid adding redundant nested live regions without a deliberate reason.

Automatic dismissal is paused while the pointer is over the surface or keyboard focus is inside it. When both conditions are clear, the full configured timeout starts again; the previous elapsed portion is not preserved. A close request stops the timer and enters the hide animation. The close callback is idempotent even though the surface can run both fade and slide animations. Disposal always releases the timer.

The shared container marshals service notifications onto the Blazor renderer dispatcher. It bounds each placement to four visible toasts; when a fifth is added, the oldest in that same placement is removed and its pending service task completes with `null`. Different placements have independent limits. Closing a Toast releases its slot and completes its pending task once. Disposing the container completes any remaining tasks with `null`.
## Layout, theme and responsive behavior

- Toast stacks are fixed to the chosen viewport edge and use a `16px` inter-item gap.
- A toast surface is capped at `380px` and fits within narrow viewports with `16px` stack padding on each side.
- The surface uses the active neutral background/foreground, transparent stroke, medium radius and shadow tokens. Intent changes the icon and announcement urgency, not the whole card background.
- RTL uses logical inline insets and mirrors start/end entry/exit motion.
- `prefers-reduced-motion: reduce` shortens the transition while retaining an animation completion event.
- `forced-colors: active` removes the decorative shadow and uses `Canvas` / `CanvasText` with a visible system-color border.
- There is no public density or size matrix; width is responsive and content-driven.

## Fluent 2 mapping and deliberate differences

The visual direction follows Fluent 2's compact neutral notification surface, semantic intent icon, fixed placement, stack spacing and brief non-blocking role. Upstream usage guidance recommends roughly **7 seconds** for passive notifications and a maximum of **four** visible notifications per toaster; this implementation uses a four-item cap and `16px` gap. See [Fluent 2 Toast usage](https://fluent2.microsoft.design/components/web/react/core/toast/usage).

The current Bluent source still has different legacy default durations: direct `Toast` and `ToastConfiguration` default to `2500ms`, while the string `ToastConfigurator` defaults to `3500ms`. This task preserves those defaults rather than silently changing time-sensitive consumer behavior. A unified seven-second default is a product/API decision for design review, not an accepted change in this task branch. The current stack overflow policy explicitly replaces the oldest item; Fluent's general max-count guidance does not dictate this exact eviction result policy.

Bluent does not add a dedicated toast action slot, progress intent, size/density API or a new service callback. Use page content, a MessageBar or a Dialog for critical/persistent information or an action that requires sustained attention.

## Verification status

- Source/API inventory and three editable Figma fallback boards are recorded. The boards were updated, visually rechecked and marked AI REVIEWED · DESIGN ACCEPTED under delegated task-level review. This accepts the design direction for implementation; it is not an independent human designer signature or automated pixel-diff approval.
- Focused `ToastRenderSemanticsTests`: **16/16** passed. Full Release solution test suite on the rebased base: **582/582**. Full solution, `Bluent.UI`, `Bluent.UI.Demo.Pages` and the SSR host Release builds passed with **0 warnings / 0 errors**. Sass generation, docs contract, Skill contract and Markdown-link checks passed.
- Real-browser scope completed on **Chrome + Blazor WebAssembly Debug** on MacBook3. Desktop `1200×757` and mobile `390×844` were exercised. All six placements were measured in both LTR and RTL; Light and Dark theme combinations were visually reviewed. All five intent-to-live-region mappings, native dismiss-button activation, five-item burst eviction (four remain), 358px mobile Toast width with 16px side gutters, and no horizontal overflow were verified.
- Keyboard verification used Tab to reach the real dismiss button (visible focus ring). With a 30-second duration and focus remaining on that button, the Toast was still present after more than 30 seconds; dismissal then remained keyboard operable.
- Production-published InteractiveServer was verified on Dev01 / Windows 11 Pro / Chrome. The circuit hydrated; Error rendered as `role=alert`; the named dismiss control removed it; Info rendered as `role=status`; and a five-item burst retained exactly four Toasts in the same placement. The temporary SSR test route was removed. See `docs/v3/quality/evidence/issue-470/production-interactive-server-report.json`.
- Native Windows High Contrast Black was enabled and read back from the OS. An Error Toast was visibly captured with a black system surface, white text, a visible white edge and a named dismiss control. The original disabled High Contrast White settings were restored exactly. See `docs/v3/quality/evidence/issue-470/native-windows-high-contrast/`. A separate Edge 158 CDP emulation probe against the production-served Toast stylesheet explicitly confirmed `matchMedia('(forced-colors: active)').matches === true`, `box-shadow: none`, white `CanvasText`, black `Canvas` and a visible white system-color border. The probe used a source-matched Toast markup fixture injected into `/components/toasts`; it validates the shipped CSS response to browser-emulated forced colors, not native OS behavior or the Blazor service lifecycle. See `docs/v3/quality/evidence/issue-470/forced-colors-emulation/`. Spoken NVDA acceptance is verified separately below; Narrator and VoiceOver were not run.
- Native screen-reader evidence (2026-12-12): Microsoft Edge, production-published InteractiveServer on Dev01 / Windows 11 Pro, NVDA 2026.3.2. **15/15 assertions passed**. The test verified all six placement live-region slots are present before a Toast is shown; Info is announced through its pre-mounted polite slot; Success/Warning/Error use assertive alert siblings outside the polite status node; each of the three messages generated exactly one NVDA `speech.speak` event sequence; and all three Dismiss buttons were focused and activated with a native Windows Enter event. The NVDA Speech Viewer window was present, but its text was not exposed through UI Automation TextPattern; the captured transcript therefore comes from NVDA debug `speech.speak` events, not from an audio recording. Narrator, VoiceOver, physical keyboard hardware, audible speaker playback and WCAG conformance were not tested. See `docs/v3/quality/evidence/issue-470/native-nvda/`.- Native Chromium site zoom was exercised against the production-published `/compatibility/server` route on Windows 11 Pro / Chrome 159.0.8154.58 from commit `6a42436f88f60f1f062ded1ad161af299d2823c1`. Saved per-host browser preferences produced real 200% and 400% zoom (not CSS scaling or CDP viewport emulation); each level passed **10/10**, with CSS viewports 632px and 316px, document widths 624px and 312px, and **0px overflow**. Real pointer activation of the native TextField label, Tab to the Button with `:focus-visible`, and Enter invoking exactly one Blazor callback were verified at both levels. Each level produced a 1264×669 PNG; run-owned Chrome processes and temporary profiles were confirmed at zero remaining. Evidence: `docs/v3/quality/evidence/issue-470/native-site-zoom/chrome-interactive-server/` (JSON plus 200%/400% screenshots).
- The shared Dialog/Chrome probe fix passed 31/31 locally on Chrome/WebAssembly (MacBook3) and 31/31 on Production InteractiveServer (Dev01). It was re-run on the rebased task head `753dbab6` with Chrome 159 / Production InteractiveServer: **31/31**, zero runtime errors. Its report and seven screenshots use the `chrome-server-rebased` prefix under `docs/v3/quality/evidence/issue-459/`. No spoken NVDA/Narrator/VoiceOver acceptance, WCAG conformance, independent human designer signature or pixel-diff certification is claimed. The current 2.x reference remains authoritative for released consumers.
