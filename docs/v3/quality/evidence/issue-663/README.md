# DockPanel #663 — delivery evidence

**Implementation state:** complete on `v3/issue-663-dockpanel-layout-final`; core implementation commit `8caf95162026d462888fff56a6fa22531380b85e`; generated CSS bundle cleanup commit `04134a346888f8ed94ac2616b8a2e51d033dd7a9`; replacement PR [#727](https://github.com/vrassouli/Bluent/pull/727); isolated v3 work only. The pull request and exact-head hosted CI are the remaining workflow steps. This is not a released 2.x change.

## Design artifact

Owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`): [Page 137 · DockPanel Floating & layout correction · #663](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=7a328fe9-730b-808a-8009-1ff9e5f8e0ab).

- Page id: `7a328fe9-730b-808a-8009-1ff9e5f8e0ab`.
- Board: `#663 · DockPanel surface, region ownership & responsive states · DRAFT`, node `7a328fe9-730b-808a-8009-1ff9e6378274`.
- The board records the Start/StartSide and End/EndSide composition, opaque surface/elevation, host-slot sizing, and responsive regression matrix.

This is an editable AI-authored engineering proposal. It is labelled **DRAFT**; it is not human designer approval or pixel-diff certification.

## Implementation summary

- Open DockContainers now use `colorNeutralBackground1` and the existing `colorNeutralStroke1` border. Floating adds `shadow4` and is bounded by the containing SplitPanel region with `max-inline-size` / `max-block-size` of 100%.
- DockContainer now participates in available flex space (`flex: 1 1 auto`) while retaining zero minimum inline/block sizes and its existing docked `block-size: 100%` behavior.
- The showcase now puts the Navigation DockBar in `StartSide` and the Inspector DockBar in `EndSide`; their DockContainers stay in `Start` / `End`. Floating overlays therefore remain inside their content region without obscuring persistent adjacent rails.
- The narrow demo layout explicitly orders all six regions and keeps the side rails responsive. The generated `bluent.ui.components.min.css` was regenerated from canonical `Styles/Components/components.css` after rebase; no conflict-marker residue remains in source, expanded output or minified output, and the Dark-title `colorNeutralForeground1` rule is retained. The Explorer content now contains a real nested `nested-tools` DockBar/Container and its two `DockPanel` registrations; another `rotated-actions` DockName is hosted by an independent SplitPanel with its own rail and Center region.
- The task branch is rebased onto the current `bluent-v3` head, including #725's built-in DockContainer title foreground token for Dark-theme contrast. No DockPanel, DockBar, DockContainer, SplitPanel, service or public token API was changed by #663. No v2.x asset, package, tag or deployment was changed.

## Production browser verification

Executed against a Release-published `Bluent.UI.Demo.SSR` host using the production InteractiveServer compatibility route `/compatibility/dock-panels-server`.

| Browser | Assertions | Runtime errors | HTTP failures |
|---|---:|---:|---:|
| Chrome `159.0.8154.108` | **69/69 passed** | 0 | 0 |
| Edge `159.0.4402.72` | **69/69 passed** | 0 | 0 |

Both reports are retained as `browser-production/chrome-report.json` and `browser-production/edge-report.json`. The browser runner also stores matching PNG captures and host logs in the same directory.

The 69 assertions in each browser cover:

- InteractiveServer hydration; named DockBar groups; icon-only accessible names; active labelled regions and native pressed state.
- Independent StartSide/EndSide rails, no rail overlap, DockContainer slot fill and opaque themed surfaces.
- Pointer-drag resizing on Start and End, each verified at configured min and max bounds.
- Real menu-driven Pinned/Floating transitions for both Start and End; Floating surface/elevation and containment inside its SplitPanel region; return to Pinned.
- A genuinely nested DockBar/DockContainer and registrations inside Explorer child content; nested Floating stays inside a local host and clear of the nested rail.
- An independent DockName inside its own SplitPanel; Floating/Pinned changes do not leak to nested or workspace DockModes.
- Switching away from Explorer unmounts nested content; returning remounts its DockBar, DockContainer and active registered child panel.
- Dynamic DockPanel registration, activation, removal and unregister-on-dispose.
- A 10,000-record virtualized activity feed, bounded DOM window and advancement to the final records.
- Shared-DockName state synchronisation across two containers.
- RTL, Dark theme, host-owned density, 390px/320px no-page-overflow, reduced-motion emulation and browser-emulated forced-colors.

Both browsers finished with zero JavaScript runtime errors and zero HTTP failures. Native Windows Contrast Themes and spoken screen-reader testing were not performed; browser emulation and Chromium accessibility inspection are not substitutes for those tests.

Screenshots include `chrome-dockpanel-initial.png`, `chrome-dockpanel-end-floating.png`, `chrome-dockpanel-nested-floating.png`, `chrome-dockpanel-dynamic-active.png`, `chrome-dockpanel-virtualized.png`, `chrome-dockpanel-shared-floating.png`, `chrome-dockpanel-mobile-390.png`, `chrome-dockpanel-mobile-320.png`, `chrome-dockpanel-forced-colors.png`, and equivalent Edge captures.

## Release build and test verification

| Check | Result |
|---|---|
| Focused DockPanel renderer/service tests | **8/8 passed** |
| Issue #663 source/markup regression guards | **11/11 passed** |
| `npm run build:scss --prefix src/Bluent.UI` | Passed; existing Sass/Bootstrap deprecation warnings only |
| `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror` | Passed; 0 warnings, 0 errors |
| Full Release solution build | Passed; 0 warnings, 0 errors |
| Full Release solution tests | **1,080 passed, 0 failed, 0 skipped** |
| v3 docs contract | Passed; 0 findings |
| v3 Skills contract | Passed; 8 reviewed files, 0 errors |
| Markdown links | 666 files checked |
| Public API inventory (`audit_v3_public_inventory.py --check`) | Passed; 66 retrieval families |
| Python regression guard / Node probe syntax / `git diff --check` | Passed |

The Sass compiler emitted legacy `@import`, Bootstrap Sass function and color-function deprecation warnings from the existing global component pipeline; compilation succeeded. No unrelated Sass migration was attempted in this issue.

## Remaining limitations / workflow

- The exact-head hosted PR CI must be checked again on replacement PR #727 after the regenerated CSS bundle commit; the prior Evidence Policy failure was caused by stale conflict markers in the committed minified bundle and is fixed locally.
- Native OS contrast and spoken assistive-technology acceptance remain untested and are not claimed.
- The Penpot board remains DRAFT; no independent human designer sign-off or pixel-diff certification is claimed.
- This task is not part of `sprint-04`; it was not silently added to the active sprint.
- PR target is `bluent-v3` only. Do not merge this v3 work into `Dev`, `main`, stable branches or released 2.x packages. Project #5 must remain in Review while the PR is open and move to Done only after accepted integration into `bluent-v3` and issue closure.
