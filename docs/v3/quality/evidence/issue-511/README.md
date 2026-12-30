# BreadcrumbItem #511 — accepted implementation and validation evidence

**Issue:** #511
**Implementation PR:** #617
**Task branch:** v3/issue-511-breadcrumbitem (retained for provenance)
**Integration target:** bluent-v3
**Merge commit:** 2335279a427cf53b3d8d1edd6f84873ef159b494
**Merged head:** eeaecc78c13685a5bcaafa78384e1b58841a4ade
**Status:** accepted and merged into bluent-v3; unreleased NuGet API.

## Design

Owned Penpot file: Bluent v3 Design System, Page 84 (68e15949-3fec-800f-8009-13148e3b2284).

- Anatomy/API: 68e15949-3fec-800f-8009-13148e653e1f
- States/interaction: 68e15949-3fec-800f-8009-13148ff593c5
- Accessibility/themes/RTL: 68e15949-3fec-800f-8009-13149210bcc0

The three editable boards were exported, visually inspected and compared with the source DOM/API and combined runtime evidence. A delegated AI source/design parity review found no blocking mismatch; the boards are marked **AI REVIEWED · ACCEPTED**. This is not an independent human designer signature or pixel-diff certification. The review corrected the Penpot DOM examples so aria-current="page" is on the owning li, matching the implemented markup.

## Implementation ownership

#511 owns child item output and styles:
- Ancestor locations with non-empty Href are native anchors and forward Target.
- Current location with null/empty Href is non-interactive visible text inside its owning li[aria-current="page"]; no href-less anchor or extra focus stop.
- Separators are sibling list items hidden from the accessibility tree; redundant item/separator icons are decorative.
- Existing direct API Title, Href, Target and Icon is preserved, alongside inherited base attributes.
- No speculative Items, Disabled, OnClick, route-matching, overflow-menu or custom keyboard API was introduced.

Parent #467 owns the Breadcrumb nav/list root, shared sizes, single-line horizontal scrollport, focus protection and root RTL context. The combined trail must be validated as one component family.

## Combined browser and renderer evidence

The combined local preview included parent #467 root commit 19ef2452a8016a5aa7f607ea6fa64716b62da93e with this child implementation. Evidence is stored under runtime/.

| Check | Result |
|---|---:|
| Chrome + WebAssembly | 17/17 |
| Chrome + production InteractiveServer | 17/17 |
| Edge + WebAssembly | 17/17 |
| Edge + production InteractiveServer | 17/17 |
| Combined browser matrix | **68/68** |
| Combined focused Breadcrumb root + item HtmlRenderer tests | **14/14** |
| Combined Release solution build | 0 warnings / 0 errors |
| Combined full Release solution tests | **522/522**, 0 skipped |
| Child task branch focused item tests | **7/7** |
| Child task branch full Release tests | **515/515** |

The browser matrix covers named navigation, ancestor/current semantics, target forwarding, decorative icons/separators, all three sizes, native Tab traversal, Persian RTL, narrow 320px root scrollport, reduced motion, browser-emulated forced-colors, Chromium AX structure and absence of unexpected browser/console/network errors. Four JSON reports and sixteen PNG captures are retained under runtime/.

## Native Windows High Contrast

A separate native run was captured on 2026-12-10 using Windows 11, Edge and production-published InteractiveServer against the combined parent+child preview. Windows High Contrast was enabled through the OS system-parameter API; Edge confirmed matchMedia('(forced-colors: active)').matches === true. All **17/17** native-run assertions passed, including link/current semantics, target forwarding, sizes, Tab order, Persian RTL, 320px root scrollport, reduced motion, native forced-colors signal and Chromium AX tree.

Evidence: runtime-native-windows/edge-server.json plus four screenshots (desktop, narrow 320px, native forced-colors, reduced motion). The original Windows configuration was restored after the run (High Contrast disabled; flags 126; High Contrast White scheme). Native spoken NVDA, Narrator and VoiceOver output remains untested. Chromium AX diagnostics did not expose a distinct current-page property in the captured response. No blanket WCAG certification is claimed.

## Consumer stylesheet generation

The shipped consumer stylesheet is wwwroot/bluent.ui.components.min.css. bundleconfig.json explicitly generates it from compiled Styles/Components/components.css with BundlerMinifier minification enabled. The previous output was deleted before the Release build to prove regeneration. The regenerated child asset contains the non-link current-span styles, corrected .separator selector, RTL chevron transform and reduced-motion rule; the legacy .seperator typo is absent. Root scrollport/focus-inset rules remain parent #467-owned and are not duplicated by this child task.

Validation commands:
    npm run build:scss --prefix src/Bluent.UI
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror

The Release build reported the minified asset output with zero warnings and zero errors.

## Security and quality gates

The hosted Baseline Quality Gate exposed a NuGet security advisory through Microsoft.Extensions.Validation 10.0.15. ASP.NET Core/.NET package references were serviced to 10.0.16 across ten projects; the fail-closed security quality guard was updated accordingly. The 13-project NuGet vulnerability audit found no vulnerable packages.

- Quality-gate contract tests: 51/51
- v3 docs guard: 0 findings
- Skill guard: 7 files reviewed / 0 errors
- Markdown links: 346 files scanned
- Public inventory: 66 retrieval families

## Hosted CI and integration

Exact-head GitHub Actions for eeaecc78c13685a5bcaafa78384e1b58841a4ade completed **63/63 checks successfully**, with zero failures. PR #617 was squash-merged into bluent-v3 as 2335279a427cf53b3d8d1edd6f84873ef159b494. The delegated automated-agent review was recorded as a COMMENT, not a human APPROVE event.

This issue is accepted and merged, but the NuGet package is unreleased. The parent Breadcrumb root issue #467 and PR #616 remain separately in progress until the integrated root PR passes its own exact-head CI and merge. No Dev/main/stable/2.x source, package, release or deployment is changed.
