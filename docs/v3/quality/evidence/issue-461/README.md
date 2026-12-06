# Issue #461 — Menu root evidence ledger

> Active implementation on `v3/issue-461-menu`; unreleased and not yet merged into `bluent-v3`. Project #5 Status remains **In progress** pending a separate design-to-code parity review and green exact-head hosted PR checks.

## Ownership and scope

- #461 owns the root `Menu` component: existing public parameters (`Trigger`, `Items`, `Placement`), inherited root identity/style/Tooltip, managed Bluent Button disclosure, root Popover container, accessible naming of the contained MenuList, root placement and open/close lifecycle.
- [#462](https://github.com/vrassouli/Bluent/issues/462) owns `MenuList`; [#517](https://github.com/vrassouli/Bluent/issues/517) owns `MenuItem`; [#526](https://github.com/vrassouli/Bluent/issues/526) owns `MenuDivider`; [#527](https://github.com/vrassouli/Bluent/issues/527) owns `MenuItemGroup`. This PR does not change their source, public APIs or implementation. The Menu showcase consumes `MenuItemGroup` and `MenuDivider` only as existing content-composition examples required by the source-census evidence policy.
- Exactly one semantic `role="menu"` is emitted: by the existing MenuList. The Popover surface is the controlled detached container; it is not a second nested menu role.
- No new public Menu parameter, enum, component type or design token is introduced. Existing Popover `AccessibleTriggerState` and the existing Bluent Button managed-menu cascade are reused.

## Design provenance

- Issue: [#461](https://github.com/vrassouli/Bluent/issues/461).
- Task branch: `v3/issue-461-menu`; based on `origin/bluent-v3` at `78473816`.
- Draft PR: [#601](https://github.com/vrassouli/Bluent/pull/601), target `bluent-v3`.
- Existing working file: [Bluent v3 working Figma file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `14:2`; boards [root anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-169), [root trigger/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-305), [root states/placement/theme/RTL](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-375). Figma fallback was used because the Penpot connection was unavailable. All three editable boards were updated and visually inspected for root-only scope; they remain **DRAFT · SOURCE REVIEW**. Roboto is a temporary canvas font only; runtime typography remains unchanged.
- API/reference: [Menu v3 root reference](../../../components/menu.md) and [design/API contract](../../../design/MENU-DESIGN-AND-API-CONTRACT.md).

## Local automated validation

| Check | Result | Scope / boundary |
| --- | --- | --- |
| TypeScript / Webpack ESM + Global | PASS | Both production bundles and source maps generated from the root trigger Enter/Space handler. |
| Sass component CSS | No Menu-specific Sass change | No #461 item/list styling changes; existing CSS asset consistency is covered by the Popover bundle gate. |
| Full Release solution build with warnings as errors | PASS, **0 warnings / 0 errors** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`. |
| Focused Menu HtmlRenderer tests | PASS, **5/5** | Managed Button disclosure attributes, host identity/style/unmatched attributes, accessible-name routing helpers, unchanged three-parameter public API, custom trigger content. Portal-created menu content is validated in the browser, not HtmlRenderer. |
| Full solution tests | PASS, **472/472** | `dotnet test Bluent.sln --configuration Release --no-build`; 0 failed, 0 skipped. |
| Public CLR inventory | PASS, **unchanged** | 140 fully-qualified public CLR types, 8 shared owned bases, 817 declared component properties; no public contract baseline change. |
| Public source/family census | PASS | `scripts/quality/audit_v3_public_inventory.py --check`; 140 source candidates / 66 retrieval families. The Menu showcase retains usage evidence for the separately owned #526 MenuDivider and #527 MenuItemGroup without changing either component. |
| Popover JS bundle/source contract | PASS | Source, generated ESM/global bundles, maps and shipped assets match. |
| Popover JS regression suite | PASS, **26/26** | `scripts/quality/test_v3_popover_js_bundle.py`. |
| v3 docs contract | PASS, 0 findings | `scripts/quality/check_v3_docs_contract.py`. |
| Markdown links | PASS | 316 Markdown files checked. |
| v3 Skills contract | PASS, 0 errors | 7 reviewed files. |
| Git whitespace validation | PASS | `git diff --check`. |

## Real-browser validation — Chrome / InteractiveServer

Validated against the dedicated `/compatibility/menus-server` route, which renders the shared showcase under a live Blazor InteractiveServer circuit. The ordinary `/components/menus` SSR route is not counted as an interactive browser test.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Root disclosure via pointer | PASS | Click on `File actions` opens exactly one `role=menu` node named `File commands`. |
| Managed trigger entry via keyboard | PASS | Enter, Space, ArrowDown and ArrowUp each open the focused root trigger's menu. |
| Accessible name — explicit label | PASS | `aria-label="File commands"` is exposed as the accessible name of the one semantic menu node. |
| Accessible name — labelled by | PASS | `aria-labelledby="custom-menu-label"` produces the menu name `Account commands`; the icon-only trigger separately has `aria-label="Account options"`. |
| Root Escape dismissal | PASS | Escape closes the root surface; subsequent keyboard entry reopens it. |
| Root Tab exit | PASS | Tab closes the open root menu without a focus trap. |
| RTL root disclosure | PASS | Persian RTL trigger opens a single named menu surface, with its caller-provided Persian accessible name. |
| Root placement | PASS | BottomStart, TopEnd (above its trigger) and RightStart (to the right of its trigger) were checked from live browser bounds. |

## Remaining evidence before Review/Done

- Edge was not installed on MacBook3; repeat the browser matrix in Edge on a capable host.
- The local WebAssembly host displayed a Blazor error overlay with service-worker/asset 404s; no WebAssembly pass is claimed. Repeat on a correctly based/deployed host.
- Capture root-menu placement bounds across BottomStart/TopEnd/RightStart, Light/Dark comparison and browser-emulated forced-colors checks. These are not claimed as browser-validated by this run.
- The Figma boards remain DRAFT. Obtain a separate design-to-code parity review and record it before moving the issue to Review. The canvas font substitute is not typography-parity evidence.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver and native UI Automation remain unverified; browser DOM/CSS tests are not substitutes.
- Exact-head hosted GitHub Actions must complete successfully on the corrected scope commit before this PR can leave Draft.

## Acceptance boundary

Do not claim MenuList/MenuItem keyboard, item selection, deep submenu, checkbox/radio, item focus or item-overflow acceptance under #461; these belong to #462/#517. Do not claim independent human designer approval, pixel-diff certification, native OS contrast, spoken AT or hosted CI unless evidence is recorded. No stable 2.x package, release, deployment, `Dev` or `main` branch is modified.
