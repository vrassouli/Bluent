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
| TypeScript/Vite production build and ESM/static parity | Hosted Chrome-only XScale job compiles TypeScript, verifies generated ESM matches shipped wwwroot bundle, and syntax-checks ESM/UMD. |
| Docs/Skill/Markdown checks | Passed; 622 Markdown files checked, no findings. |
| Public API inventory | Audit --check passed (140 source candidates / 66 families); 20 inventory tests passed. |
| Production InteractiveServer Edge/CDP runtime | 11 passed / 0 failed; Persian RTL, same-instance live changes, data order, keyboard, 320px and zero runtime/network errors. |
| Dedicated production InteractiveWebAssembly runtime — Chrome | 12 passed / 0 failed; actual WebAssembly hydration, keyboard metadata recovery after simulated host DOM reconciliation, live XScale, Persian RTL, numeric point order and 320px layout. |
| Dedicated production InteractiveWebAssembly runtime — Edge | 12 passed / 0 failed; same recovery and live XScale acceptance, with no console/HTTP/network errors. |
| Hosted compatibility workflow (run 50491300904, PR head 23bb6557) | 38 successful jobs, 0 failures, 5 conditionally skipped, 0 pending; both exact-head XScale WASM jobs and the Chrome Vite/ESM parity gate passed. |
| Full Release solution build | Passed; 0 warnings / 0 errors. |
| Full Release solution tests | 1,007 passed / 0 failed / 0 skipped. |
| node --check for runtime probe | Passed. |

## Production InteractiveWebAssembly runtime

The dedicated production WebAssembly probes ran on 2026-12-19 against the final adapter implementation in commit c42ae5cff8196fced57f3d7e5154b03aa9616c31; the PR head includes the Windows line-ending-safe parity gate at 23bb6557a38088724f45ac56a50832af4c54c899. Hosted workflow run 50491300904 executed Chrome job 155794395672 and Edge job 155794395644; both passed 12/12 assertions (0 browser errors, 0 assertion failures). The probe deliberately removes tabindex, aria-keyshortcuts and the keyboard help/status nodes; the observer restores them once and links them through aria-describedby without duplicate nodes or MutationObserver feedback. The browser reports confirm renderer=WebAssembly, role=img, tabindex=0, aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape", and aria-describedby referencing the Persian semantic description plus generated keyboard help/status nodes. The same Chart adapter and Chart.js instance survive Display true → false → true and live title changes from "اندازه‌گیری" to "اندازه‌گیری · عنوان زنده". Numeric Scatter X values remain [3, 5, 10, 12, 16]. The 320px viewport has body width 305px and a 239.4px canvas inside its 239.4px host. Both reports record no console, HTTP, network or runtime errors.

- Chrome evidence artifact: https://github.com/vrassouli/Bluent/actions/runs/50491300904/artifacts/17311730280
- Edge evidence artifact: https://github.com/vrassouli/Bluent/actions/runs/50491300904/artifacts/17311232060
- Vite/static ESM parity artifact: https://github.com/vrassouli/Bluent/actions/runs/50491300904/artifacts/17310604239

## Production InteractiveServer runtime

The latest Production InteractiveServer Edge run was captured at 2026-12-19T10:14:18.374Z and passed 11/11 checks. Canvas computed direction is rtl; it exposes role=img, tabindex=0 and Arrow/Home/End/Escape shortcuts. A five-row semantic X/Y table has Persian headers. Initial Chart.js X title “اندازه‌گیری” changed live to “اندازه‌گیری · عنوان زنده” in both adapter input and actual Chart.js options. Display true → false → true reached the same adapter and Chart.js instance. Scatter X values remained [3, 5, 10, 12, 16]. SignalR connected; at 320px the canvas remained 239.4px inside its 239.4px host, page width was 305px, and there were no console, HTTP or network errors. Screenshots: edge-xscale-server-initial.png, edge-xscale-server-hidden.png, edge-xscale-server-updated-title.png, edge-xscale-server-restored.png, edge-xscale-server-narrow-320.png. Machine-readable report: runtime/edge-xscale-server-runtime.json.
Penpot boards are editable AI-authored engineering proposals, not human design approval or pixel-diff certification. HtmlRenderer does not prove live browser options. Browser-emulated Forced Colors/Reduced Motion is not native OS validation; Chromium AX is not spoken screen-reader acceptance. No 2.x package, Dev/main, stable NuGet release, tag or deployment is authorized.
