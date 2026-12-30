# Issue #528 — ToolbarButtonItem evidence

**Task branch:** `v3/issue-528-toolbar-button-item`
**Target:** `bluent-v3`
**Project #5:** Review
**Core implementation validation commit:** `db34a26d` (rebased onto the latest `origin/bluent-v3`; the generated Component Lab queue was synchronized in a follow-up commit).
**Package:** `Bluent.UI`
**Component:** `Bluent.UI.Components.ToolbarComponent.ToolbarButtonItem`

This is unreleased v3 work. Existing 2.x packages and consumer documentation remain authoritative for released applications.

## Source/API findings

- The existing public component exposes six direct parameters: `Text`, `MenuLabel`, `Icon`, `OnClick`, `Dropdown` and `Appearance`. The `ToolbarButtonAppearance` values remain `Default`, `Primary` and `Subtle`.
- `ToolbarButtonItem` inherits `BluentUiComponentBase`; it is not an `OverflowItemComponentBase`, does not register with v3 `Overflow`, and does not receive v3 `Toolbar` roving focus or arrow-key behavior.
- There are three source-backed render modes: simple command, dropdown-only Popover trigger, and split command plus trailing Popover trigger.
- `MenuLabel` remains in the public API but is not consumed by the current Razor markup. This task intentionally does not invent new rendering/accessibility semantics for it.
- A generic `Dropdown` fragment remains generic Popover content; it is not automatically a `role=menu` surface.

## Changes

- In split mode, the caller/component `id` remains on the trailing Popover trigger. Only `id` is removed from the primary button's unmatched-attribute dictionary, preventing duplicate DOM IDs while preserving all other consumer-supplied attributes. The input dictionary is not mutated.
- Native disabled state is mirrored to the trailing split trigger. Boolean `false` and null remain enabled; Boolean `true` disables; any non-null string is treated as a present HTML Boolean attribute (including the literal string `"false"`).
- The component retains its legacy `toolbar-button` CSS class and adds `bui-toolbar-button` alongside it, fixing the selector mismatch that previously left this public component outside the shared v3 appearance/focus styles without removing the compatibility class. Shared styles now include a 2px `:focus-visible` ring, Dark-theme focus color, browser-emulated Forced Colors system focus/disabled colors and Reduced Motion transition suppression.
- A dedicated `/components/toolbar-button-items` showcase demonstrates all six direct parameters, the inherited `Id` / `Class` / `Style` / `AdditionalAttributes` and Tooltip settings, all three appearances across all three render modes, command callbacks, disabled state, Persian RTL and explicit caller naming for an icon-only button.
- A local InteractiveServer probe route is provided at `/compatibility/toolbar-button-items-server`.
- The editable engineering proposal is in the owned Penpot file **Bluent v3 Design System**, page 113 (`a65f3fc3-f6d0-80b7-8009-1caa201f0e50`), board `a65f3fc3-f6d0-80b7-8009-1caa203ad97d`. Its inspectable SVG export is retained as `toolbar-button-item-penpot.svg`. It is AI-authored and remains an engineering draft; no independent human design sign-off or pixel-diff approval is claimed.
- The #528 public-source inventory adds the canonical reference and dedicated showcase to the Toolbar-family source evidence. The official 66-family Component Lab queue was regenerated; only the `existingDocumentationFiles` and `existingConsumerExampleFiles` for Toolbar #473 changed. The queue remains 66 families, 18 representative pilots, 16 browser-backed specimens and zero accepted families. `check_v3_component_lab.py`, the queue generator check and public inventory audit passed after regeneration.

## Verification

**Core source/runtime validation:** commit `db34a26d`. The generated Component Lab queue was subsequently synchronized from canonical inventory; hosted exact-head CI is rerunning on the follow-up commit.

| Check | Result |
|---|---:|
| Focused `ToolbarButtonItemContractTests` | 10/10 passed |
| Full `Bluent.sln` Release build (`-warnaserror`) | Passed |
| Full solution test suite, Release, no build | 920/920 passed; 0 failed; 0 skipped |
| `audit_v3_public_inventory.py --check` | Passed |
| `test_v3_public_inventory.py` | 20/20 passed |
| Bluent.UI Release build | Passed |
| Demo.Pages Release build | Passed |
| Demo WebAssembly host Release build | Passed |
| Demo InteractiveServer host Release build | Passed |
| HTTP route checks | WebAssembly route 200; InteractiveServer probe route 200 |
| v3 Skill contract checker | Passed (7 reviewed files, 0 errors) |
| Chrome Headless / Debug WebAssembly (interaction regression) | 14/14 passed: hydration, all appearances/render modes, simple/dropdown/split callbacks, detached Popover open/Escape dismissal, split ID/disabled, and 320px closed/open viewport bounds |
| Chrome Headless / Debug WebAssembly (focus/accessibility review) | 8/8 passed: 320px page bounds, both CSS class hooks on all 28 rendered controls, split ID, keyboard focus ring, Light/Dark, browser-emulated Forced Colors, Reduced Motion, and mirrored disabled state |
| Chrome Headless / Release InteractiveServer | 8/8 passed: SignalR WebSocket handshake (101), interactive readiness, both classes on all 28 controls, split ID/disabled, simple Save callback, split Popover and Schedule callback, dropdown-only Popover and New row callback, and no invented menu role |
| Browser artifacts | `toolbar-button-items-wasm.json`, `toolbar-button-items-server.json`, `toolbar-button-items-focus.json`, `toolbar-button-items-wasm-320.png`, `toolbar-button-item-focus-light.png` |
| Design artifact | `toolbar-button-item-penpot.svg` (exported from the owned Page 113 board) |
| Native OS contrast / spoken assistive technology | Not tested |

On the validated task head, the full Release solution build passed with 0 warnings / 0 errors and all 920 solution tests passed. The Release InteractiveServer host also built with 0 warnings / 0 errors. The docs contract (0 findings), Skill contract (7 reviewed files / 0 errors), Markdown-link check (569 files), Component Lab 66-family queue/source contract, public inventory audit and 20 inventory unit tests all passed on the rebased task tree. Sass regenerated successfully; its output contains existing deprecation warnings for legacy `@import` / Bootstrap Sass, but no compilation errors.

## Remaining acceptance boundaries

- The 14/14 WebAssembly interaction probe and 8/8 focus/accessibility probe are local Chrome Headless Debug evidence. The 8/8 Release InteractiveServer probe records a successful SignalR handshake plus all three interaction paths. Edge was not run. Hosted exact-head CI must pass on the follow-up queue-sync commit.
- The Penpot Page 113 board has an inspectable retained SVG export and has been reviewed against the source/API/interaction contract. It remains an AI engineering draft; independent human design sign-off and pixel-diff certification are not claimed.
- Native Windows Contrast Themes and spoken screen-reader output were not exercised. Browser Forced Colors is emulation, not native OS validation.
