# Issue #418 — Foundation Completion & Closure-Readiness Record (2026-11-29)

> **Record purpose:** consolidated engineering completion evidence for Issue #418 and PR [#575](https://github.com/vrassouli/Bluent/pull/575). The record distinguishes automated evidence from human/native-OS acceptance; GitHub remains the source of truth for the live PR and issue lifecycle.
> This record consolidates the finalized D1–D5 contracts, Penpot design reconciliation, automatable verification evidence, zero-regression confirmation for Components 01–14 (`#428–#441`), and the explicit transfer of remaining non-automatable human/native OS gates to `#427`, `#457`, and `#459`. No stable `Dev`, `main`, or `2.x` branch, NuGet package publication, or deployment is touched.

- **Issue:** [#418 — `[v3/Foundation] Create Fluent 2 design language, token schema and themes`](https://github.com/vrassouli/Bluent/issues/418)
- **Parent Epic:** [#416 — Bluent v3 — Fluent by Design](https://github.com/vrassouli/Bluent/issues/416)
- **Prior merged PR:** [#500](https://github.com/vrassouli/Bluent/pull/500) (merged into `bluent-v3` at `284fd1e7c712caf629865c5102c0ce8d9007ed63`)
- **Follow-up completion branch:** `v3/issue-418-completion` (based directly on `origin/bluent-v3` at `a7bbeaf554de4fc6bc3435fe53388d0a0ab329c3`)
- **Workflow at handoff (2026-11-29):** `Review`; move to `Done` only after PR #575 is approved and merged into `bluent-v3`.

---

## 1. Finalized D1–D5 Foundation Contracts

### D1 — Public Token Vocabulary & Opt-In Bridge (Option B)
- **Compiled source:** `src/Bluent.UI/Styles/Components/_v3-token-contract.scss` (compiled into `Styles/Components/components.css` and bundled into `wwwroot/bluent.ui.components[.min].css`).
- **Scope:** strictly opt-in under `[data-bui-v3-tokens][data-bui-theme]` and `[data-bui-v3-tokens] [data-bui-theme]`. Legacy `--color*`, `--spacing*`, and `--fui-*` variables are never redefined or removed.
- **Taxonomy:** 16 source roles (`9 bluent.color.*` public reusable palette primitives + `7 bluent.source.*` internal context-constrained roles), `17 bluent.semantic.*`, `13 bluent.component.*` private implementation aliases (**46 logical color roles** per brand/mode across 10 brands × Light/Dark = 20 combinations).
- **Non-color foundation bridge:** `96` CSS source + `5` design/policy source → `104` semantic → `14` component candidates across 20 brand/mode themes (`1,920` source values verified).
- **Emitted first-wave semantic text aliases:**
  - `--bui-v3-text-primary` → `var(--bui-v3-color-foreground1)` (`--colorNeutralForeground1`; Label `#430` primary text boundary)
  - `--bui-v3-text-disabled` → `var(--colorNeutralForegroundDisabled)` (visual-only disabled state)
  - `--bui-v3-text-placeholder` → `var(--bui-v3-color-foreground4)` (`--colorNeutralForeground4`; TextField `#432` placeholder boundary; `20/20` Filled-darker BG3 pairs pass `>= 4.5:1`, min Light `4.5423:1`, min Dark `6.4663:1`)
- **Danger & validation boundaries preserved:** `bluent.semantic.text.dangerAccessible` (Label decorative required marker only), `bluent.semantic.status.danger` (non-text indicator only on studied neutral surface; Dark `4.164:1`), and tentative `semantic.text.validation` (`60/60` neutral-base pairs `>= 4.5:1`, min `5.2036:1`; `2,180`-pair opaque-host diagnostic confirms non-universality) remain excluded from the compiled public bridge.

### D2 — 40 Dark Brand Foreground Values Locked Inside `[data-bui-v3-tokens]`
- All **40 source-derived Dark foreground values** (`10 brands × Action Rest / Link Rest / Link Hover / Link Pressed`) are now finalized and locked inside the opt-in `[data-bui-v3-tokens]` bridge in `_v3-token-contract.scss`:
  - `--bui-v3-action-foreground`
  - `--bui-v3-semantic-link-foreground-rest`
  - `--bui-v3-semantic-link-foreground-hover`
  - `--bui-v3-semantic-link-foreground-pressed`
- Every Light mode inherits its matching Fluent `--bui-v3-color-brand-foreground*` source role. Every Dark mode brand selector (`default`, `excel`, `office`, `outlook`, `powerapps`, `powerbi`, `powerpoint`, `stream`, `teams`, `word`) emits its exact audited hex value meeting **>= 4.6:1** on opaque Dark `--colorNeutralBackground1` (`#292929`), with minimum **4.6001:1** (`Teams` Action/Link Rest) and maximum **4.6891:1** (`Excel` Link Hover).
- **Zero legacy mutation:** unscoped `--colorBrandForeground1`, `--colorBrandForegroundLink`, `--colorBrandForegroundLinkHover`, and `--colorBrandForegroundLinkPressed` in `theme-*-dark.css` remain untouched, guaranteeing zero visual or contrast regression for completed Button (`#428`) and Link (`#431`).

### D3 — Focus Host Contract (Option A)
- Same-painted-host attributes inside `[data-bui-v3-tokens]`:
  - `data-bui-v3-focus-mode="light|dark"`
  - `data-bui-v3-focus-host="neutral|brand|brandHover|danger|inverted"`
- Maps to `--bui-button-focus-ring-color` while preserving Button's existing `2px` outline / `2px` offset `:focus-visible` geometry and `@media (forced-colors: active)` system `Highlight` override.
- Fail-closed fallback: missing/unknown metadata and unsupported translucent, gradient, image-backed, or composited surfaces receive no host-specific override and preserve the existing visible keyboard-focus ring.

### D4 — Portal Ownership & Dialog Accessibility API (Option A)
- Existing shipped CLR API names from PR `#500` are preserved unchanged:
  - `Bluent.UI.Components.PortalThemeScope` (immutable sealed record: `Mode`, `Direction`, `Density`, `UseV3Tokens`, `Brand`)
  - `DialogConfigurator.SetThemeScope(PortalThemeScope?)`
  - `DialogConfigurator.SetAccessibleDialog(string name)` and `SetAccessibleDialog(string name, string closeButtonLabel)`
  - `DialogConfigurator.SetAccessibleDescription(string description)`
  - `DialogConfigurator.SetReturnFocusTargetId(string elementId)`
  - `DialogConfigurator.SetModalKeyboardNavigation(bool enabled = true)`
  - `DialogConfigurator.SetInitialFocusTargetId(string elementId)`
- Popover follows its nearest live owner cascade; service Dialog captures an immutable `PortalThemeScope` snapshot at `ShowAsync`; unscoped calls preserve legacy fallback. Route/container disposal completes pending opt-in Dialog tasks (including return-focus-only contexts).

### D5 — Detached Popover Surface Role/Name Contract & Real-Browser AX Closure
- Shipped nullable parameters on `Popover`: `SurfaceRole`, `SurfaceAriaLabel`, `SurfaceAriaLabelledBy` (plus `AccessibleTriggerState` and cascading `ThemeScope`), validated fail-closed via `PopoverSurfaceAccessibilityContract`, kept out of JS `PopoverSettings`, and rendered exclusively on `{TriggerId}_surface`.
- **Closed real-browser AX gap (2026-11-29):** `Popovers.razor` and `scripts/quality/probe_v3_popover_runtime.mjs` now verify via Chromium CDP **`Accessibility.getFullAXTree`** (matched by `backendDOMNodeId`) that:
  1. Keyboard `Enter` opens the live-named Popover and `Accessibility.getFullAXTree` resolves `aria-labelledby` (`popover-live-initial-name` → `"Initial live Popover group"`, `role="group"`, no `aria-modal`).
  2. Keyboard `Escape` dismisses the surface and restores focus to the exact trigger button.
  3. Live parent parameter updates (`SurfaceRole`: `group` → `dialog`, `SurfaceAriaLabelledBy`: `popover-live-initial-name` → `popover-live-updated-name`) refresh the exact `{TriggerId}_surface` root in place.
  4. Reopening via keyboard `Enter` resolves the updated `Accessibility.getFullAXTree` node (`role="dialog"`, name `"Updated Popover dialog"`), and `Escape` again restores focus to the trigger.

---

## 2. Authoritative Penpot Reconciliation (`Bluent v3 Design System`)

- **Working file:** `Bluent v3 Design System` — File ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000` (live-verified at revision **928** on 2026-11-29; active themes observed as `Light · Draft` + `default / light`).
- **Upstream read-only reference:** `Microsoft Fluent 2 Web (Community)` — File ID `b64f6665-c9ab-80b5-8008-c3cd9685a0a0` (untouched).
- **Live TokenSet audit (`scripts/quality/penpot_v3_issue418_token_schema_audit.js`):** **1,285/1,285 assertions PASS**, `0` failures across both Mode themes and all `20` Brand×Mode preview themes.
- **Reconciled & PNG-inspected pages/boards (all marked `AI REVIEWED · READY FOR SIGN-OFF` — delegated technical review, not independent human sign-off):**

| Page | Page ID | Board ID(s) | Reconciliation Summary |
|---|---|---|---|
| **Page 45** | `d0bcea67-3af4-8071-8008-d8e442b90ed1` | `d0bcea67-3af4-8071-8008-d8e4c3d426d0`<br>`fce13529-02e2-80e4-8008-df6f76b3b4ac` | Updated status, D2 opt-in lock, and native AT gate transfers; both boards PNG-exported and visually verified. |
| **Page 52** | `388782f1-b766-8073-8008-f3299e62827a` | `388782f1-b766-8073-8008-f3299e849141` | Aligned Option B inventory with compiled `_v3-token-contract.scss`; fixed wrapped subtitle to single line (`w=1600, h=24`); PNG-verified. |
| **Page 53** | `388782f1-b766-8073-8008-f32b0b243fc9` | `388782f1-b766-8073-8008-f32b0b39e88b` | Aligned Option A Focus host contract with compiled `--bui-button-focus-ring-color` + `Highlight`; PNG-verified. |
| **Page 54** | `388782f1-b766-8073-8008-f32c913ab071` | `388782f1-b766-8073-8008-f32c9154ed0d`<br>`24212ef8-fb72-801e-8008-ff8ab7d62f7c` | Fixed stale `SurfaceLabel`/`SurfaceLabelledBy` drift to exact compiled `SurfaceRole`/`SurfaceAriaLabel`/`SurfaceAriaLabelledBy`; synced shipped CLR signatures & `getFullAXTree` proof; both boards PNG-verified. |
| **Page 55** | `388782f1-b766-8073-8008-f32e8223fd29` | `388782f1-b766-8073-8008-f32e823c8580` | Verified all 40 hex values and 4-decimal ratios match `issue-418-brand-matrix.preview.json` and `_v3-token-contract.scss`; PNG-verified. |

---

## 3. Zero-Regression Confirmation for Completed Components 01–14 (`#428–#441`)

- All completed v3 components (`Button` #428, `Icon` #429, `Label` #430, `Link` #431, `TextField` #432, `NumericField` #433, `Checkbox` #434, `Switch` #435, `RadioGroup` #436, `SelectField` #437, `DateField` #438, `TimeField` #439, `MaskedField` #440, `OtpField` #441) compile and pass all **317/317** `.NET` Release tests with zero API breaks and zero legacy `--color*` mutations.
- **Follow-up opt-in alias adoption (tracked separately from `#418`):** Components 01–14 currently consume existing shipped `--color*` Fluent CSS variables directly and do **not** need to be reopened to close `#418`. Any future migration of individual components to opt-in `--bui-v3-*` aliases is an independent post-`#418` task (or part of `#424` migration alignment) and is explicitly excluded from `#418` closure.

---

## 4. Verification Matrix — local evidence and exact-head GitHub CI (2026-11-29)

| Suite / Command | Result | Scope / Notes |
|---|---|---|
| `npm run build:scss` (`src/Bluent.UI`) | **PASS** | Compiled `_v3-token-contract.scss` into `Styles/Components/components.css`. |
| `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` | **PASS** | **0 Warning(s), 0 Error(s)**; bundled `wwwroot/bluent.ui.components[.min].css`. |
| `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore` | **PASS** | **317/317 passed, 0 failed, 0 skipped**. |
| `test_v3_issue418_*.py` (6 suites) | **PASS** | **73/73 passed** (`additive_api_ledger` 8, `native_hc_black_evidence` 10, `native_hc_black_scoped_portals` 6, `native_hc_evidence` 7, `native_uia_evidence` 12, `public_token_bridge` 5, `review_contract` 25). |
| `test_v3_token_preview_contrast.py` | **PASS** | **15/15 passed**. |
| `test_v3_validation_text_contrast.py` | **PASS** | **10/10 passed**. |
| `test_v3_approved_focus_host_token_bridge.py` | **PASS** | **7/7 passed**. |
| `generate_v3_token_preview.py --check`, `generate_v3_foundation_preview.py --check`, `sync_v3_token_demo_asset.py --check`, `generate_v3_scoped_brands.py --check` | **PASS** | 0 drift; legacy variables unmodified. |
| `audit_v3_token_preview_contrast.py` & `audit_v3_validation_text_contrast.py` | **PASS** | 360 token contrast checks + 60/60 neutral validation pairs (min `5.2036:1`). |
| `check_v3_docs_contract.py` / `check_v3_skill_contract.py` / `check_markdown_links.py` | **PASS** | 0 findings / 6/6 reviewed files / 0 broken links. |
| Real-browser Popover + D5 `Accessibility.getFullAXTree` matrix (`probe_v3_popover_runtime.mjs`) | **PASS** | **Chrome/WASM 83/83**, **Edge/WASM 83/83**, **Chrome/Published InteractiveServer 83/83**, **Edge/Published InteractiveServer 83/83** (**332/332 total**, 0 failures, 0 JS exceptions, owned browser cleanup `remaining=0`). |
| Native Safari.app / VoiceOver | **Not run locally** | Local MacBook MCP returned `401 Unauthorized`; no native Safari.app or VoiceOver speech session is claimed. |

### Exact-head GitHub Actions

All **10/10** workflow runs associated with commit `7c5ed216f02bf6968908aad1a3e654dd831b8a04` completed successfully, including Token Contract, Documentation Contract, Skill Routing Contract, Local Package Boundary, Baseline Quality Gate, Interaction Source Contract, WebKit Portal Lab, Firefox Portal Lab, Component Lab Pilot, and Real Compatibility Browsers. The Real Compatibility Browsers workflow completed **30/30 jobs successfully**. This is hosted CI evidence for that exact SHA; it does not replace native OS or spoken assistive-technology testing.

---

## 5. Explicit Transfer of Remaining Human / Native OS Gates

Per maintainer decision (2026-11-29), the following non-automatable human and OS-level verification gates are **not blockers for closing `#418`** and are formally transferred with honest evidence boundaries:

| Transferred Gate | Target Owner Issue(s) | Current Evidence Boundary |
|---|---|---|
| Spoken screen-reader sessions (Narrator / NVDA / VoiceOver) | **#427** (Release Gates), **#457** (Popover), **#459** (Dialog) | Chromium `Accessibility.getFullAXTree` and Windows UIA trees verified; spoken audio output is not certified by `#418`. |
| Physical keyboard hardware testing | **#427** (Release Gates), **#457** (Popover), **#459** (Dialog) | Real CDP key events and synthetic OS UIA input verified; physical hardware sessions remain release/overlay gates. |
| Custom user-defined Windows Contrast Themes | **#427** (Release Gates) | Built-in Windows 11 High Contrast White & Black + browser `forced-colors: active` verified; user-defined custom schemes remain in `#427`. |
| Native Safari.app / SafariDriver + VoiceOver | **#427** (Release Gates), **#459** (Dialog) | Playwright WebKit CI provides automated WebKit coverage; native Safari.app + VoiceOver remains in `#427` / `#459`. |
| Native OS Persian IME composition, caret & cross-platform font metrics | **#427** (Release Gates) | Direct Persian layout and system-font continuity verified; composition-based OS IME remains in `#427`. |
