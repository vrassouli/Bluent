# BreadcrumbItem #511 — combined validation evidence

Branch: v3/issue-511-breadcrumbitem
Target: bluent-v3
Implementation commit: 42aa41efa5bba100b0b782d5c648ea8c72e96cbb
Parent integration tested: #467 commit 19ef2452a8016a5aa7f607ea6fa64716b62da93e
Validation date: 2026-12-10
Status: delegated AI technical/design review complete; unreleased

## Design

Owned Penpot file: Bluent v3 Design System, Page 84
Page ID: 68e15949-3fec-800f-8009-13148e3b2284

- Anatomy/API: 68e15949-3fec-800f-8009-13148e653e1f
- States/interaction: 68e15949-3fec-800f-8009-13148ff593c5
- Accessibility/themes/RTL: 68e15949-3fec-800f-8009-13149210bcc0

Three editable boards were exported, visually inspected, and compared with the source DOM/API and combined runtime evidence. A delegated AI design/API parity review found no blocking mismatch; all three boards are marked AI REVIEWED · DESIGN ACCEPTED. This is not an independent human designer signature or pixel-diff certification. The review corrected the Penpot DOM examples so aria-current="page" is on the owning li, matching the implemented markup.

## Combined browser acceptance

The four-cell matrix was executed on a local integration preview combining parent #467 (root layout, scrollport, focus protection) and child #511 (item semantics and styles). Parent commit 19ef2452 and child commit 42aa41ef were combined; the child's six-variant showcase was used as the test fixture.

| Browser | Runtime | Assertions | Result |
|---|---|---:|---|
| Chrome | WebAssembly | 17/17 | PASS |
| Chrome | Production InteractiveServer | 17/17 | PASS |
| Edge | WebAssembly | 17/17 | PASS |
| Edge | Production InteractiveServer | 17/17 | PASS |
| Total | Four cells | 68/68 | PASS |

Coverage includes named navigation landmarks; native ancestor anchors and Target; a non-link current list item with aria-current=page; decorative separators and icons; Small/Medium/Large sizes; native Tab traversal; Persian RTL chevron mirroring; 320px document overflow and inner scrollport behavior; reduced motion; emulated forced-colors; Chromium accessibility-tree structure; and browser console/exception/network checks.

At 320px, document width remained at or below the viewport width in all four cells and the long trail remained scrollable inside the root list. Every runner reported browser cleanup remaining=0.

Runtime reports and screenshots are retained in the runtime directory:
- Four JSON result files (one per browser/runtime combination).
- Sixteen PNG captures (desktop, 320px narrow, reduced-motion and forced-colors for each cell).

## Build, tests and static guards

| Check | Result |
|---|---|
| Focused Breadcrumb root + item HtmlRenderer tests | 14/14 passed |
| Full Bluent.sln Release build | 0 warnings / 0 errors |
| Full Bluent.sln Release tests | 522/522 passed; 0 skipped |
| v3 docs contract | PASS; 0 findings |
| v3 Skill contract | PASS; 7 Skill files reviewed, 0 errors |
| Markdown links | 350 files checked |
| Public API inventory | PASS; 66 retrieval families |
| Browser probe syntax | PASS |
| Git whitespace / diff check | PASS |

The solution build also built the production InteractiveServer SSR and WebAssembly demo hosts.

## Implemented behavior and API boundary

BreadcrumbItem preserves its existing direct API: required Title and optional Href, Target and Icon. Ancestor items render as native anchors; the current item renders as a non-interactive span inside its owning li with aria-current=page. Separators are sibling list items hidden from assistive technology. Item and separator icons are decorative when their visible title supplies the accessible name. No speculative Disabled, OnClick, Items, Overflow, route-matching or keyboard parameters were added.

Ownership stays divided: #511 owns child item output, current-item semantics, item icons and separator behavior; #467 owns the nav/list root, shared sizes, horizontal layout, focus-safe scrollport and root RTL context. The combined preview preserved the parent root CSS rather than moving root responsibilities into the child branch.

## Packaged stylesheet generation

The consumer-facing stylesheet is _content/Bluent.UI/bluent.ui.components.min.css. bundleconfig.json now explicitly generates wwwroot/bluent.ui.components.min.css from the compiled Styles/Components/components.css with BundlerMinifier minification enabled. The exact build was run after removing the previous output to prove regeneration:

    npm run build:scss --prefix src/Bluent.UI
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror

The Release build reported Minified wwwroot/bluent.ui.components.min.css, with 0 warnings and 0 errors. The resulting child-owned asset contains the non-link current-span styles, the corrected .separator selector, RTL chevron transform and reduced-motion rule; the legacy .seperator typo is absent. Root scrollport/focus-inset rules are intentionally owned by parent #467 and are not duplicated into this child-only stylesheet output.

## Native Windows High Contrast run

A separate native run was captured on 2026-12-10 using Windows 11, Edge, production-published InteractiveServer and the combined local preview commit 37e076e0d9e0c007a7a6e6e14e5ec204b83bbe46 (parent #467 root commit 19ef2452a8016a5aa7f607ea6fa64716b62da93e plus the #511 implementation). The operating-system High Contrast setting was enabled through the Windows system parameter API; Edge confirmed matchMedia(forced-colors: active) was true. All 17/17 native-run assertions passed, including semantics, link target, item sizes, Tab order, RTL, 320px root scrollport, reduced motion, native forced-colors signal and Chromium AX tree. Four PNG captures and the JSON are retained in runtime-native-windows/. The prior Windows configuration was restored (High Contrast disabled; flags 126; High Contrast White scheme). The native run is distinct from the browser-emulated forced-colors matrix above.
## Accessibility evidence limits

Chromium AX inspection maps the current node to a list item and exposes its visible title as static text. The tested Chromium response does not expose a separate current-page property for that node. This is diagnostic evidence only and is not spoken screen-reader validation.

Native Windows High Contrast was tested on Windows 11 with Edge and the production-published InteractiveServer fixture. The operating-system High Contrast flag was enabled for this run (Edge reported matchMedia(forced-colors: active) === true); 17/17 assertions passed. Evidence is in runtime-native-windows/edge-server.json with four captures: desktop, 320px narrow, native forced-colors and reduced-motion. The original OS settings were restored after the run (High Contrast disabled; flags 126; scheme High Contrast White). This native OS check verifies the browser media signal, focus outline and breadcrumb semantics; it is not spoken assistive-technology validation. Native NVDA, Narrator and VoiceOver spoken output were not tested. The separate four-cell runtime matrix uses browser-emulated forced-colors. No blanket WCAG certification is claimed.

## Remaining workflow gates

- Exact-head GitHub Actions CI: The preceding product-code head 7e0366f989f933bd4126559cfdd37bfaa0d0321b completed 63/63 hosted checks successfully. Subsequent documentation/evidence changes and the minified stylesheet build configuration create a new exact head; its hosted CI must be checked before merge. A delegated AI technical review is recorded separately as a COMMENT, not as a maintainer approval.
- No additional design/maintainer review is required for the delegated AI review requested in this task; an independent human sign-off is not claimed.
- Native spoken assistive technology (NVDA, Narrator and VoiceOver) remains untested.
- Parent #467 remains dependent on child #511 acceptance and the combined trail. Neither issue should be marked Done until its target-branch PR is accepted and merged into bluent-v3.

This evidence records local technical verification and delegated AI design/API parity acceptance. It does not claim an independent human designer signature, native spoken assistive-technology acceptance or blanket WCAG certification. It remains unreleased.
## Hosted-CI security remediation

The initial hosted Release build surfaced the newly published high-severity ASP.NET Core advisory GHSA-rqwp-67g9-2w53 / CVE-2026-136568 through the transitive Microsoft.Extensions.Validation 10.0.15 package. The repository had explicit ASP.NET Core / Microsoft.Extensions 10.0.15 PackageReferences across ten project files. These were aligned to **10.0.16**, the patched .NET 10 servicing version. This is a dependency-security/build-enablement adjustment only; Breadcrumb public API and runtime behavior are unchanged.

Post-remediation verification on the #511 task branch:
- Forced solution restore: PASS.
- Release solution build with warnings treated as errors: 0 warnings / 0 errors.
- Full task-branch solution tests: 515/515 passed; 0 skipped.
- NuGet vulnerability audit across all 13 solution projects: no vulnerable packages reported.
- No explicit 10.0.15 package pins remain in tracked project files.

The combined parent #467 + child #511 preview validation remains the 68/68 browser matrix and 522/522 full test count recorded above. The task-branch-only count is 515/515 because the parent #467 commit is not part of this PR branch.
The repository's fail-closed security quality guard was updated with the same servicing floor: both WebAssembly.Server and WebAssembly.DevServer now require at least .NET 10.0.16. Its 51 positive/negative contract tests pass, including explicit mutation cases proving that 10.0.15, 10.0.14 and 10.0.7 are rejected. The standalone quality gate checker passes.
