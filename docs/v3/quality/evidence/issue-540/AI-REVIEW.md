# Issue #540 — delegated AI review record

Review type: AI-performed source, API, accessibility, design and runtime review. No human designer sign-off, maintainer approval, native Windows contrast certification or spoken assistive-technology result is claimed.

## Reviewed change

- Task branch: `v3/issue-540-mditablist-reorder`
- Integration base / PR target: `bluent-v3`
- Rebased onto current `bluent-v3` head: `6f82d1d5bc78e86e3654133cc60f66f220144673` (includes the intervening #532, #533, #539 and #542 merges); #540 migration entry is M107.
- Task implementation commit used for the final production browser runs: `b83777df62aa8b123b5708aa72207a1d893b9d67`.
- Production InteractiveServer / Chrome: 28/28 passed, captured 2026-12-19T06:49:45.476Z.
- Production InteractiveWebAssembly / Chrome: 28/28 passed, captured 2026-12-19T06:50:44.032Z.
- Both browser reports identify the task implementation commit above in their `sourceCommit` field.
- Browser: Google Chrome 159.0.8154.112, headless via DevTools Protocol.
- Viewports: 1440×1000 and 320×900.
- Runtime/console/HTTP errors: none in either report.

## API and compatibility findings

- [x] Existing #492 members `TabChanged`, `Class`, `EmptyContent`, `Add`, `Remove` and `CloseTab` remain present.
- [x] The only new public `MdiTabList` parameters are `Reorderable = false`, `TabOrder` and `TabOrderChanged`.
- [x] `TabOrder` uses stable `TabId`, not indices. Duplicate IDs use the first occurrence; unknown IDs are ignored; unlisted open documents append in original opening sequence.
- [x] `TabOrderChanged` emits a read-only ordered ID snapshot; the host owns persistence and can feed the value back through `TabOrder`.
- [x] No public API was added to shared `TabList`.
- [x] Shared `_tabs` and `_tabItems` registries are synchronized using existing `Data` identity, with overflow recalculated.
- [x] Reorder preserves selected document identity and component instance; the implementation does not call `TabChanged` or document activation/deactivation callbacks for a move.
- [x] Pointer drag/drop is not shipped. Nonfunctional native drag/pointer attempts were removed; accessible native Move earlier/Move later buttons are the supported interaction.

## Accessibility, layout and localization

- [x] Native action buttons have document-specific accessible names and are outside `role=tablist`.
- [x] Boundary actions are disabled; move result is announced once through a polite live region.
- [x] Shared `TabList` remains the sole owner of arrow navigation, roving tabindex, Home/End and RTL focus behavior.
- [x] More-menu is used to select an overflowed source document; the independent reorder controls then act on the same stable selected TabId.
- [x] Tab and Close remain sibling controls; no nested interactive descendants are introduced.
- [x] Persian `fa-IR` and English resource strings updated.
- [x] Reduced-motion behavior introduces no animated reorder; existing semantic theme roles are reused.
- [x] Chrome production probes exercised RTL and the 320px overflow case.
- [ ] Native Windows Contrast Themes and spoken screen-reader behavior were not run.

## Design review

- Authoritative Penpot file: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, revision **1482**.
- Page 101: `0d7c2902-eb0f-8016-8009-1de839744f52`.
- Boards: anatomy/API `0d7c2902-eb0f-8016-8009-1de839a26ef4`; states `0d7c2902-eb0f-8016-8009-1de8a3e439a1`; RTL/overflow/accessibility `0d7c2902-eb0f-8016-8009-1de8a64c54e7`.
- Corrected the anatomy board to present a separate selected-document reorder group above the tab strip, not per-tab reorder arrows or a drag insertion marker. The API card now uses the actual three implemented parameters.
- Updated the state matrix to describe controls visible, committed move announcements and controlled order rather than a draggable/drop-target interaction.
- Updated More/overflow and reduced-motion notes to match the shipped behavior.
- Exported and visually inspected the updated anatomy/API board. The AI review found the revised layout and control placement consistent with the source markup. This remains an AI review, not independent designer sign-off.

## Final automated verification — 2026-12-19, after rebase

| Check | Final result |
|---|---|
| JS webpack build | PASS |
| SCSS build | PASS |
| Utilities Release build, warnings as errors | PASS, 0 warnings / 0 errors |
| Demo Pages Release build, warnings as errors | PASS, 0 warnings / 0 errors |
| Demo SSR Release build, warnings as errors | PASS, 0 warnings / 0 errors |
| Demo InteractiveWebAssembly client Release build, warnings as errors | PASS, 0 warnings / 0 errors |
| Full solution Release build, warnings as errors | PASS, 0 warnings / 0 errors |
| Focused MDI/TabList tests | 17/17 PASS |
| Full solution tests | 977/977 PASS |
| v3 docs contract | PASS, 0 findings |
| v3 Skills contract | PASS, 7 reviewed files, 0 errors |
| Markdown links | PASS, 607 files |
| Public API inventory | PASS, 66 API rows |
| `git diff --check` | PASS |
| Production InteractiveServer / Chrome | 28/28 PASS |
| Production InteractiveWebAssembly / Chrome | 28/28 PASS |

## Findings and resolutions

1. **Shared registry ordering:** reordering only the MDI document list would leave the primary TabList and More clone in their previous order. Added internal `ReorderItemsByData` to synchronize both registered lists by existing `Tab.Data` identity and recalculate Overflow. No shared public API was added.
2. **More-menu MDI context:** the original MDI cascade only surrounded the tab fragment, while More content renders in a Popover subtree. Moved the cascading `MdiTabList` value around the full TabList so More clones resolve the same parent and stable TabId.
3. **Selected-document synchronization:** MdiTab reports selection by stable TabId; move controls resolve the currently selected document identity rather than persisting a positional index.
4. **Controlled order in demo:** demo host stores the immutable `TabOrderChanged` snapshot and feeds it back through `TabOrder`.
5. **Unreliable pointer drag:** native drag and subsequent pointer-event attempts did not establish a verifiable browser gesture. Removed the nonfunctional handle and handlers; updated component docs, migration M106, Skill and Penpot to mark drag as deferred. Accessible Move buttons are the complete shipped interaction.
6. **WASM probe layout:** WebAssembly host has no server-shell sidebar element. The harness treats an absent sidebar as already isolated; the latest WASM run passed all 28 assertions.

## Remaining limitations

- Microsoft Edge is not installed on the connected MacBook. Edge × Server and Edge × WASM remain untested.
- Native Windows Contrast Themes and a spoken Narrator/NVDA/VoiceOver session were not run.
- No human designer sign-off or maintainer approval is fabricated.

## Source snapshot hashing

The source snapshot SHA-256 below covers the task branch diff against the rebased `bluent-v3` base plus current metadata cross-reference updates, excluding `docs/v3/quality/evidence/issue-540/` to avoid self-reference. It uniquely identifies the reviewed working-tree source/docs snapshot.

- workingTreeSourceSha256: `a78ba233221c24a446aefaabe488addf10984db28c14e55e14d05e6f270f7256`

## Delivery state

- Task implementation commit is `b83777df62aa8b123b5708aa72207a1d893b9d67`; the final evidence snapshot records the exact implementation source commit; subsequent evidence-only commits do not change product source.
- PR #708 targets `bluent-v3`; its rebase has been resolved locally and will be force-pushed with lease.
- Project #5 Status remains `In progress` until the refreshed PR is ready for review.
- Do not mark Done or close #540 until PR acceptance and merge into `bluent-v3`.
