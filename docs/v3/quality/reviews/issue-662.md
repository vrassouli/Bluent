# Issue #662 — DockContainer title contrast — delegated AI review

**Review type:** AI-performed engineering, design/API, compatibility, accessibility and acceptance review.
**Issue:** [#662 — DockContainer title text lacks contrast in Dark theme](https://github.com/vrassouli/Bluent/issues/662)
**Task branch:** `v3/issue-662-dockcontainer-contrast`
**Integration target:** `bluent-v3` only.
**Implementation commit reviewed:** `a066f2ac5249511da6abeb0701a6401a862f81a5`.
**Project #5 Status:** In progress; exact-head hosted CI pending PR publication.
**Design provenance:** Owned Bluent v3 Design System Penpot, Page 135, board `7a328fe9-730b-808a-8009-1ffc2d210d13` (AI-reviewed engineering draft; not human designer approval or pixel-diff certification).

## Scope and decision

Issue #662 is a focused visual defect follow-up to DockPanel #482 and concerns the built-in title rendered by consumer-facing `DockContainer`. The implementation changes only the direct title foreground to the existing semantic `--colorNeutralForeground1` role. It preserves the existing `--colorNeutralBackground2` header surface. Light/Dark values remain owned by the active theme; there is no hard-coded color, Dark-only override, new token, public API addition, or runtime behavior change.

Caller-supplied `HeaderContent` replaces the built-in title and remains consumer-owned. More/Close controls and their hover/focus/selected states remain owned by the shared Button/Popover primitives; this issue does not duplicate their state handling.

**AI review decision:** No blocking source/API, semantic-token, stylesheet, local renderer-test, build, computed-contrast, or responsive-viewport finding remains in the locally executable scope. Exact-head hosted CI remains pending and Project #5 must remain In progress until that gate completes. This is not a human maintainer approval, independent designer sign-off, native OS/AT certification, or pixel-diff acceptance.

## Criteria reviewed

| Area | Review and evidence | Result |
|---|---|---|
| Selector ownership | Only the built-in `.bui-dock-container > .header > .title` receives the explicit foreground; header surface and other controls remain unchanged. | PASS |
| Semantic theme roles | Foreground uses `--colorNeutralForeground1`; header continues to use `--colorNeutralBackground2`; no literal color or new token was introduced. | PASS |
| Light/Dark contrast | Actual computed style from the emitted bundles: Light `rgb(36,36,36)` on `rgb(250,250,250)`, **14.87:1**; Dark `rgb(255,255,255)` on `rgb(31,31,31)`, **16.48:1**. Five visible built-in titles produced each result. | PASS |
| Theme inventory | Static guard checked all 20 theme CSS outputs (10 Light / 10 Dark) and verified both semantic roles are declared. | PASS |
| Nested/independent containers | Chrome probe found and measured five visible DockContainer title elements in the published DockPanels SSR fixture, including the independent/nested composition. | PASS for measured DOM |
| RTL/responsive | Dark RTL title contrast also passed at 390px and 320px; the showcase shell had no local horizontal overflow at either viewport. | PASS for emulated browser viewport |
| Interaction ownership | More actions remained keyboard-focusable and focusing it did not alter the title foreground. No new interaction or public API was added. | PASS for tested focus path; broader live SignalR selection/hover interaction not tested locally |
| Custom content boundary | Docs and Skill explicitly preserve caller-supplied `HeaderContent` as consumer-owned; the built-in title selector does not claim to style custom markup. | PASS |
| API/compatibility | No component parameter, CLR signature, runtime method, localization resource, JS module or package dependency changed. Public inventory check remains 140 source candidates / 66 retrieval families. Released 2.x consumers were not touched. | PASS |
| Design artifact | Real editable owned Penpot board records title/surface pairing, Light/Dark, RTL/nested composition and ownership boundaries. | PASS as AI-reviewed engineering draft; no human sign-off or pixel diff claimed |
| Documentation/evidence | Canonical v3 reference, design/API contract, changelog, task Skill, evidence README, probe, runner and retained JSON/PNG evidence updated. | PASS |

## Test and build evidence

- `npm run build:scss --prefix src/Bluent.UI` — PASS.
- `DockPanelRenderSemanticsTests` — **8/8 passed**.
- `Bluent.UI` Release build — **0 warnings / 0 errors**.
- `Bluent.UI.Demo.Pages` Release build — **0 warnings / 0 errors**.
- Full `Bluent.sln` Release build with warnings as errors — **0 warnings / 0 errors**.
- Full Release solution suite — **1,080/1,080 passed**, 0 failed, 0 skipped.
- `check_v3_dockcontainer_contrast.py` — PASS; 20 theme files, 10 Light / 10 Dark.
- `test_v3_dockcontainer_contrast.py` — **3/3 passed**.
- `check_v3_docs_contract.py` — PASS, 0 findings.
- `check_v3_skill_contract.py` — PASS, 8 reviewed files, 0 errors.
- `check_markdown_links.py` — PASS, 663 Markdown files checked.
- `audit_v3_public_inventory.py --check` — PASS, 140 source candidates / 66 retrieval families; no public inventory change.
- `git diff --check` — PASS.
- Production-published Chrome 159.0.8154.112 computed-CSS probe — **9/9 assertions**, 0 browser runtime errors, 0 HTTP failures. Four PNGs and `chrome-report.json` are under `docs/v3/quality/evidence/issue-662/browser-production/`.

## Browser environment and evidence limitations

1. **InteractiveServer/SignalR path — not verified in this local run.** The production-published SSR route rendered the real DockPanels markup, but its `#dockpanel-server-ready` marker remained `false`. The recorded 9/9 assertions are computed CSS tests against production-published SSR DOM, not a live InteractiveServer event/circuit test.
2. **Local stylesheet host quirk — isolated and documented.** The local host's linked `_content/Bluent.UI/*.css` stylesheet objects were present but exposed `cssRules.length === 0`. The probe therefore injects the freshly generated `bluent.ui.theme.default.min.css` and `bluent.ui.components.min.css` bundles, records the native link state and bundle rule count, and measures computed styles after injection. Do not represent this as validation of static asset serving by that local host.
3. **Browser availability.** Chrome 159 was available and tested. Edge was not installed on this MacBook; no Edge result is claimed.
4. **Native accessibility/contrast.** No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver result was captured. Browser color measurements and focus checks do not substitute for native OS/high-contrast or spoken assistive technology.
5. **Design acceptance.** The Penpot board is an AI-reviewed engineering draft. No independent human designer signature or pixel-diff baseline is claimed.
6. **Hosted CI.** GitHub exact-head checks have not run yet; reconcile the PR's workflows before moving Project #5 to Review or considering integration.

## Changes deliberately not made

- No change to public `DockContainer`/`DockPanel`/`DockBar` API, service contracts, event handlers, lifecycle, selection state or JS interop.
- No recoloring of the header surface, More/Close buttons, custom `HeaderContent` or consumer-defined content.
- No new global token, component API, package dependency or localization resource.
- No change to released 2.x files/assets, `Dev`, `main`, NuGet packages, stable release, tag or deployment.

## Exact commit and PR

- Implementation/evidence commit: `a066f2ac5249511da6abeb0701a6401a862f81a5`.
- Task branch: `v3/issue-662-dockcontainer-contrast`.
- PR base: `bluent-v3` only; PR URL/number and exact-head hosted results to be appended after publication.
