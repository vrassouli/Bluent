# Issue #514 — CardFooter delegated technical review

## Scope reviewed

CardFooter source/API and parent-owned stylesheet were inspected. It retains one direct ChildContent: RenderFragment? parameter, one plain .card-footer wrapper and the current flex/wrap/12px-gap contract. No component API, production style, JavaScript, localization, dependency or release asset was changed.

The task branch was rebased onto current bluent-v3 after TreeItem #520 integrated. The migration ledger preserves Radio M88 and TreeItem M89, and records CardFooter as M90. Refreshed runtime evidence was run on application source revision 4c1f0ea179dfd39c6a78ca80a067bc26edfa73d1.

## Acceptance checklist

- [x] Public direct-parameter contract checked against source/reflection test.
- [x] Empty content, supplied-fragment order and inherited attributes covered by HtmlRenderer tests (7/7).
- [x] Parent static group semantics and active whole-card action boundary covered.
- [x] Parent size/appearance remain owned by Card.
- [x] Four editable owned Penpot engineering boards created, exported and inspected.
- [x] Dedicated InteractiveAuto showcase and production InteractiveServer probe compile.
- [x] Chrome / Edge x WebAssembly / production InteractiveServer CardFooter matrix passed 76/76; zero runtime errors.
- [x] Desktop, Persian RTL and 320px screenshots retained for all four browser/render-mode pairs (12 PNGs).
- [x] Full solution Release build passed with zero warnings and zero errors.
- [x] Full solution tests passed 845/845, zero skipped.
- [x] Docs contract, Skill contract, Markdown links (524 files) and whitespace checks passed.
- [x] Shared generic Edge / production InteractiveServer compatibility probe passed locally after rebase: 101/101, zero errors.
- [x] Actual Chromium Edge per-site zoom passed at 200% and 400% (10/10 each), with zero overflow; JSON and nine PNG captures retained.
- [ ] Fresh exact-head hosted PR CI — pending after pushing the rebased evidence commit.

## Findings and decisions

- An initial focused test expected raw Persian text in HTML; HtmlRenderer correctly emitted numeric HTML entities. The assertion was corrected to HTML-decode output; no product code change was required.
- Footer itself must not be focusable or receive a role. Child controls retain native focus and keyboard behavior.
- Narrow responsive specimen was refined to demonstrate wrapping; browser probes separately verify 320px viewport width and scrollWidth/clientWidth behavior.
- Responsive Penpot board label positions were corrected and its export re-inspected.
- Previous hosted CI on predecessor head 2fdd104eb480c6400a647c42312da79d4b1d2c06 failed the generic Edge / Server compatibility fixture. Root cause remains unestablished; the test was not weakened. The same generic Edge / production InteractiveServer probe now passes locally on rebased source (101/101), but only a fresh exact-head hosted run closes that gate.

## Evidence limitations

Penpot boards are editable engineering proposals, not human designer sign-off. Browser CDP/emulation is not physical touch hardware or native Windows Contrast Themes. DOM/AX checks are not spoken assistive-technology testing. Native Chromium per-site zoom at 200%/400% was exercised, but is distinct from OS contrast and screen-reader acceptance. No human design approval, pixel-diff certification or native AT result is claimed.
