# Issue #514 — CardFooter delegated technical review

## Scope reviewed

CardFooter's existing source/API and parent-owned stylesheet were inspected. This issue keeps one direct ChildContent: RenderFragment? parameter, one plain .card-footer wrapper and the current flex/wrap/12px-gap contract. No component API, production style, JavaScript, localization, dependency or release asset was changed.

## Acceptance checklist

- [x] Public direct-parameter contract checked against source/reflection test.
- [x] Empty content, supplied-fragment order and inherited attributes covered by HtmlRenderer tests (7/7).
- [x] Parent static group semantics and active whole-card action boundary covered.
- [x] Parent size/appearance remain owned by Card.
- [x] Four editable owned Penpot engineering boards created, exported and inspected.
- [x] Dedicated InteractiveAuto showcase and production InteractiveServer probe compile.
- [x] Chrome / Edge x WebAssembly / production InteractiveServer browser matrix passed 76/76 assertions.
- [x] Actual desktop, Persian RTL and 320px viewport screenshots retained for each browser/render-mode pair. Browser CDP mouse clicks and browser-emulated touch taps invoke footer actions.
- [x] Full solution Release build passed with zero warnings and zero errors.
- [x] Full solution test suite passed 844/844, zero skipped.
- [x] v3 docs contract, Skill contract, Markdown links and git diff whitespace checks passed.
- [ ] Exact-head hosted PR CI — to be verified before Review / merge.

## Findings and decisions

- Initial focused test assertion expected a raw Persian string in HTML. HtmlRenderer correctly emitted numeric HTML entities. The assertion was corrected to HTML-decode the rendered output; no product code change was needed.
- Footer itself must not be focusable or receive a role. Child controls retain native focus and keyboard behavior.
- The narrow responsive specimen was refined to demonstrate real wrapping in a constrained footer width; browser probes separately verify 320px viewport width and scrollWidth/clientWidth behavior.
- The responsive Penpot board initially had several action label positions out of alignment. The board nodes were corrected and the exported board was re-inspected.

## Evidence limitations

The Penpot page is an editable engineering proposal, not a human designer sign-off. Chromium CDP/browser emulation is not native Windows Contrast Themes or physical touch-device testing (the touch probe is emulated); a DOM/AX check is not spoken assistive-technology testing. No human designer approval, pixel-diff certification or native AT result is claimed.
