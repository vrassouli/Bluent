# Issue #535 — XScale evidence

> Unreleased v3 task evidence. Renderer checks, Release builds, production InteractiveServer and browser-emulated preferences are reported separately.

## Identity and design

- Issue: https://github.com/vrassouli/Bluent/issues/535
- Parent: #486; historical dynamic-scale concern: #411.
- Branch: v3/issue-535-xscale from bluent-v3; target: bluent-v3.
- Source: Scale.cs, XScale.cs, YScale.cs, ChartScale.cs and Chart.cs in Bluent.UI.Charts.
- Showcase: /components/charts; existing dynamic builder retained.
- Tests: XScaleRenderSemanticsTests.cs.
- InteractiveServer fixture: ChartXScaleInteractiveServerProbe.razor.
- InteractiveWebAssembly fixture: ChartXScaleInteractiveWebAssemblyProbe.razor.
- Penpot: Page 128; Board A 0d68bf3d-d0b1-80ec-8009-1ea47b3497cf, Board B 0d68bf3d-d0b1-80ec-8009-1eb3653b3bcd.
- Page: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=0d68bf3d-d0b1-80ec-8009-1ea47151342b

## Implementation summary

- Preserves inherited Display=true and Text=null public parameters.
- Scale registers its ChartScale once and updates the same object in place.
- Existing nested axis title is updated in place while non-empty; null/empty omits it.
- Dispose is null-safe and idempotent. Duplicate same-key scale children fail early with a clear exception.
- YScale receives regression coverage; numeric Scatter showcase now labels X and Y.
- No standalone DOM/focus/ARIA surface or new JS/CSS/token/dependency.

## Verification record

| Check | Result |
| --- | --- |
| XScale focused renderer/source tests | 13 passed / 0 failed / 0 skipped. |
| ChartCompositionContractTests | 6 passed / 0 failed / 0 skipped. |
| ChartCompositionRenderSemanticsTests | 6 passed / 0 failed / 0 skipped. |
| Charts, Demo.Pages and Demo.SSR Release builds (-warnaserror) | Passed; 0 warnings / 0 errors each. |
| TypeScript/Vite production build | Passed. Generated dist outputs were restored because no TS source changed. |
| Docs/Skill/Markdown checks | Passed; 622 Markdown files checked, no findings. |
| Public API inventory | Audit --check passed (140 source candidates / 66 families); 20 inventory tests passed. |
| Production InteractiveServer Edge/CDP runtime | 11 passed / 0 failed; Persian RTL, same-instance live changes, data order, keyboard, 320px and zero runtime/network errors. |
| Dedicated production InteractiveWebAssembly runtime | Pending new Chrome/Edge XScale-specific hosted probe. Generic WASM compatibility matrix is separate and is not counted as XScale runtime evidence. |
| Full Release solution build | Passed; 0 warnings / 0 errors. |
| Full Release solution tests | 1,007 passed / 0 failed / 0 skipped. |
| node --check for runtime probe | Passed. |

## Production InteractiveServer runtime

The latest Production InteractiveServer Edge run was captured at 2026-12-19T10:14:18.374Z and passed 11/11 checks. Canvas computed direction is rtl; it exposes role=img, tabindex=0 and Arrow/Home/End/Escape shortcuts. A five-row semantic X/Y table has Persian headers. Initial Chart.js X title “اندازه‌گیری” changed live to “اندازه‌گیری · عنوان زنده” in both adapter input and actual Chart.js options. Display true → false → true reached the same adapter and Chart.js instance. Scatter X values remained [3, 5, 10, 12, 16]. SignalR connected; at 320px the canvas remained 239.4px inside its 239.4px host, page width was 305px, and there were no console, HTTP or network errors. Screenshots: edge-xscale-server-initial.png, edge-xscale-server-hidden.png, edge-xscale-server-updated-title.png, edge-xscale-server-restored.png, edge-xscale-server-narrow-320.png. Machine-readable report: runtime/edge-xscale-server-runtime.json.
## WebAssembly runtime

A task-specific InteractiveWebAssembly fixture and Chrome/Edge CI job have been added after the independent review identified that the original WASM matrix did not directly exercise XScale. Record the final exact-head results and uploaded browser artifacts here after both new jobs complete. Until then, do not claim dedicated XScale WASM runtime acceptance.

Penpot boards are editable AI-authored engineering proposals, not human design approval or pixel-diff certification. HtmlRenderer does not prove live browser options. Browser-emulated Forced Colors/Reduced Motion is not native OS validation; Chromium AX is not spoken screen-reader acceptance. No 2.x package, Dev/main, stable NuGet release, tag or deployment is authorized.
