# Breadcrumb #467 — integrated implementation and validation evidence

**Branch:** v3/issue-467-breadcrumb
**Base:** bluent-v3
**Current status:** integrated root + accepted child; parent PR #616 undergoing final verification. Unreleased.

## Design

Owned Penpot file **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), Page 83 (a447c3e1-4964-807c-8009-126f24aecbf9).

- Anatomy/API: a447c3e1-4964-807c-8009-126f24dec4f4
- States/RTL/layout: a447c3e1-4964-807c-8009-126f27bf6f00
- Accessibility/theme/ownership: a447c3e1-4964-807c-8009-126f2c15c1ac

The three editable Page 83 boards are marked **AI REVIEWED · ACCEPTED** after delegated source/design/API parity review. This is not an independent human designer signature or pixel-diff certification. Page 84 contains the corresponding BreadcrumbItem child boards for #511.

## Integrated implementation

Parent #467 owns the navigation landmark and ordered-list root, one-line trail, shared size, horizontal scrollport, focus-visible protection, root RTL context and root demo. Child #511 owns the child item markup and semantics and was squash-merged into bluent-v3 as 2335279a427cf53b3d8d1edd6f84873ef159b494 after all **63/63 exact-head checks** passed.

The combined DOM contract is:
- A named nav containing one ordered list.
- Ancestor locations are native anchors; the current location is visible, non-interactive text inside its owning li[aria-current="page"].
- Separators are sibling list items hidden from the accessibility tree; redundant icons are decorative.
- The trail remains on one line and scrolls horizontally when constrained. Small/Medium/Large sizes, RTL chevron mirroring and logical spacing are preserved.
- Root links render a 2px focus-visible outline with 2px offset; the root scrollport reserves 5px on all four edges so the ring is not clipped at horizontal limits or block edges. System Highlight is used in forced-colors; link transitions are suppressed for reduced motion.

## Validation

| Check | Result |
|---|---:|
| Parent-root focused renderer/API tests | 7/7 |
| Child-item focused renderer/API tests | 7/7 |
| Combined root + child renderer tests | 14/14 |
| Combined Chrome/Edge × WebAssembly/production InteractiveServer browser matrix | **68/68** |
| Combined Release solution build | 0 warnings / 0 errors |
| Combined full Release solution tests | **522/522** |
| Child-only full Release solution tests | 515/515 |
| Docs contract | 0 findings |
| Skill contract | 7 files reviewed / 0 errors |
| Markdown links | 346 files scanned |
| Public inventory | 66 retrieval families |
| Quality-gate contract tests | 51/51 |

The combined browser matrix covers named navigation, ancestor/current semantics, target forwarding, decorative icons/separators, all three sizes, native Tab traversal, Persian RTL, narrow 320px root scrollport, reduced motion, browser-emulated forced-colors, Chromium AX structure and absence of unexpected browser/console/network errors. Four JSON reports and sixteen PNG captures are retained in the child evidence folder ../issue-511/runtime/.

## Native Windows High Contrast

A separate native run was captured on **Windows 11 + Edge + production-published InteractiveServer** against the combined root + child preview. Windows High Contrast was enabled through the OS system-parameter API; Edge confirmed matchMedia(forced-colors: active).matches === true. All **17/17** native-run assertions passed, including current-page/link semantics, target forwarding, sizes, Tab order, Persian RTL, 320px scrollport, reduced motion, native forced-colors signal and Chromium AX tree. The original Windows settings were restored after the run (High Contrast disabled; flags 126; High Contrast White scheme). JSON plus four screenshots are committed under ../issue-511/runtime-native-windows/.

Native spoken NVDA/Narrator/VoiceOver output remains untested. Chromium AX diagnostics did not expose a distinct current-page property in the captured response. No blanket WCAG certification is claimed.

## Packaged stylesheet

src/Bluent.UI/bundleconfig.json explicitly generates the consumer stylesheet wwwroot/bluent.ui.components.min.css from compiled component CSS via BundlerMinifier. The previous output was deleted before the Release build to prove the file was regenerated. The shipped asset includes the root scrollport/focus rules and child current-item, corrected separator, RTL and reduced-motion rules; the stale .seperator typo is absent.

## Remaining integration gate

PR #616 remains the parent root PR. It now includes the accepted #511 child implementation and is undergoing a fresh integrated Release build, tests, docs guards, browser matrix and exact-head hosted CI. Keep #467 In progress until those integrated checks pass and PR #616 is merged into bluent-v3. Foundation #421 remains open for its wider 66-family coverage ledger; that project-wide ledger is separate from this dedicated Breadcrumb-family issue.

No Dev/main/stable/2.x source, package, release or deployment is changed.
