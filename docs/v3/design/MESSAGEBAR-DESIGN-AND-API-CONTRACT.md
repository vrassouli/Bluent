# MessageBar — design and API contract (#471)

> **Status:** implementation and delegated technical/design parity review complete (2026-12-11); unreleased pending PR #622 merge. The design decision is accepted under the user\u0027s explicit instruction that the agent perform the design and acceptance work. This is not an independent third-party designer signature or automated pixel-diff certification.

## Design provenance

- Working file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Design tool: Figma fallback. Penpot was not connected to the active workspace, so the repository's approved Figma fallback was used.
- Existing page: **00 · Foundation research (#417)**, page ID **0:1**. The Figma Starter plan is limited to three pages, so MessageBar artifacts were placed in unused canvas space on the existing foundation page. No page was deleted or repurposed.
- Saved file version: **2431754807370820978**, “MessageBar v3 proposal · #471”.
- Component Set: [MessageBar/Surface](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-426), node **348:426**, 20 variants.
- Anatomy/API board: [MessageBar · Anatomy and API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-192), node **348:192**.
- Variants/responsive board: [MessageBar · Variants and responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-290), node **348:290**.
- Accessibility/behavior board: [MessageBar · Accessibility and behavior](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-358), node **348:358**.

The three boards and Component Set are editable Figma objects. The boards and Component Set were inspected against source markup, SCSS, renderer tests, actual Chrome/Edge runtime evidence and native Windows High Contrast Black. The 20-variant set is arranged in four theme/layout rows with five intent columns. Under the user\u0027s explicit delegation, the agent accepts this design/implementation direction; no independent third-party signature or pixel-diff certification is claimed.

## Anatomy

1. Intent icon at inline-start. Decorative; hidden from assistive technology.
2. Message body. This region alone owns the live-region role.
3. Optional action fragment. Separate from the announcement region.
4. Optional dismiss button. Native Bluent Button; accessible name defaults to Bluent localized resources; an optional DismissButtonLabel override is supported.

The message fragment may contain a concise heading and supporting text. Actions should use Bluent Button/Link where appropriate and remain outside the message's live region.

## Variant and property model

The Component Set uses **Intent × Theme × Layout = 5 × 2 × 2 = 20** surface variants:

- Intent: Default, Information, Success, Warning, Danger.
- Theme: Light, Dark.
- Layout: SingleLine, Multiline.

Dismissible and Has actions are instance properties, not variant axes. Message content is editable as an instance text property in the Figma specimen; the runtime component continues to use its existing RenderFragment composition API.

## Design tokens

The file uses the existing Toast/Fluent variables as source aliases instead of inventing new brand colors. The MessageBar token collections are Starter-plan compatible: one Light and one Dark collection for Primitives, and one Light and one Dark collection for Semantic Tokens. Each collection has one mode.

Semantic mapping:
- Neutral surface/stroke/foreground: --colorNeutralBackground3, --colorNeutralStroke1, --colorNeutralForeground1, --colorNeutralForeground3.
- Success: --colorStatusSuccessBackground1, --colorStatusSuccessForeground1, --colorStatusSuccessBorder1.
- Info: --colorStatusInfoBackground1, --colorStatusInfoForeground1, --colorStatusInfoBorder1.
- Warning: --colorStatusWarningBackground1, --colorStatusWarningForeground1, --colorStatusWarningBorder1.
- Danger: --colorStatusDangerBackground1, --colorStatusDangerForeground1, --colorStatusDangerBorder1.
- Dismiss action and geometry use existing brand link, spacing and medium radius semantics.

Existing Toast intent icon components were reused for Information, Success, Warning and Danger. The Default variant currently has a neutral exclamation placeholder in Figma; the implementation uses the source-owned FluentIcons.Alert glyph. Replace the placeholder if later parity inspection requires the exact source glyph geometry.

## Interaction and accessibility contract

- Warning/Danger use role="alert" for assertive announcements.
- Default/Information/Success use role="status" for polite announcements.
- The role belongs to the message body, not the root, Actions or dismiss control. Avoid a redundant aria-live attribute.
- aria-atomic="true" applies to the message body.
- Intent icon is aria-hidden="true".
- Dismiss uses a named native Button. Bluent supplies English and Persian default accessible names; consumers may override them through nullable DismissButtonLabel.
- Tab/Shift+Tab follow document order; Enter/Space activate native buttons. There is no custom arrow-key model, focus trap or portal.
- Chrome InteractiveServer browser check at 1440 × 1200: Tab traversed Show → Hide → Dismiss with visible focus rings; Enter dismissed the parent-owned message. Removing the active dismiss button cleared the immediate visible focus indicator; the next Tab moved to the next logical control (Reset override example). No programmatic focus management is introduced. Chrome and Edge InteractiveServer probes both passed keyboard-generated Tab order and visible focus-ring assertions.
- Responsive layout uses logical properties, permits text/action wrapping, and reflows the nominal single-line form at narrow widths.
- Forced-colors uses system Canvas/CanvasText colors and retains a visible border/focus affordance. Native Windows High Contrast Black was verified on Windows 11 Pro build 28000 with Edge/production InteractiveServer; White was not verified and is not claimed.

## API compatibility and migration

The current MessageBarType enum and all existing direct parameters are preserved: Type, Dismissed, DismissedChanged, Dismissable, ChildContent, Actions, Multiline, OnDismiss and Icon. The additive nullable DismissButtonLabel parameter is an optional accessible-name override (default null); Bluent embeds English “Dismiss message” and Persian “بستن پیام” resources.

The Dismissed parameter sync fix changes behavior only where external parent state transitions were previously unable to reopen a locally dismissed component. Existing OnDismiss override precedence is preserved: consumers supplying OnDismiss continue to own the resulting visibility transition. No new JS module, service, static asset or explicit disposal requirement is introduced.

Private DOM/classes have been adjusted for the v3 grid and semantic regions. Consumers must not depend on private 2.x selectors.

## Parity and validation ledger

| Evidence area | Current evidence | Remaining evidence |
| --- | --- | --- |
| Source/API | Existing API and inherited Bluent base audited; compiled CLR snapshot updated with one additive MessageBar.DismissButtonLabel parameter; compiled contract tests 20/20 | No other type or component contract changed |
| Figma structure | 20 variants, 3 boards, Starter-compatible semantic collections; delegated review accepted 2026-12-11 | No independent designer signature or pixel-diff certification claimed |
| Renderer behavior | Focused tests 10/10; combined compiled contract tests 21/21 | No known MessageBar renderer gap |
| Build | Bluent.UI and Demo.Pages Release builds: 0 warnings / 0 errors; full solution Release build: 0 warnings / 0 errors after restore refresh to existing SSR package reference 10.0.16 |
| Package | Bluent.UI.1.0.0.nupkg: 54 entries, README/assembly/static web assets present; bundled CSS contains bui-message-bar; fa-IR satellite assembly included; not published | No NuGet publication is part of this task |
| Native accessibility | High Contrast Black 9/9; browser AX tree 4 alerts / 7 status / 4 named dismiss | Spoken Narrator/NVDA/VoiceOver and High Contrast White not claimed; no blanket WCAG claim |

References: [Fluent 2 MessageBar usage](https://fluent2.microsoft.design/components/web/react/core/messagebar/usage), [WAI-ARIA](https://www.w3.org/TR/wai-aria/), [Issue #471](https://github.com/vrassouli/Bluent/issues/471).

## Delegated implementation parity acceptance — 2026-12-11

The user explicitly directed that all design, implementation, review and acceptance work be completed by the agent without a human reviewer. Accordingly, the agent accepts the Figma proposal and its implementation mapping after auditing the MessageBar anatomy, 20 intent/theme/layout variants, semantic roles, live-region boundaries, dismiss naming/localization, sibling Actions, Dismissed synchronization, OnDismiss precedence, responsive/RTL layouts, themes and forced-colors behavior against the actual source and runtime evidence. Evidence includes 11/11 Chrome, 11/11 Edge, and 9/9 native Windows High Contrast Black assertions. This delegated acceptance is not an independent designer signature, pixel-diff certification, spoken-screen-reader certification, or blanket WCAG conformance claim.
