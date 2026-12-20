# Issue #665 — FileSelect static asset URL

## Root cause

`FileSelect.GetIcon(string)` is an existing public API and returns root-relative `_content/Bluent.UI/assets/file-types/*.svg` paths. Those values remain unchanged for compatibility. The component previously passed them directly to `Icon`, causing the browser to resolve the URL from the domain root. On GitHub Pages this drops the application's `/Bluent-V3-Demo/` base path and returns 404 even though the SVG is present in the published static web assets.

## Implementation

The internal rendering path now resolves the existing icon path against the active `NavigationManager.BaseUri`, while the public static `GetIcon` contract is retained. The resolved URI is passed to the existing `IconDefinition.FromImage` rendering path. No component markup, visual styling, selection behavior, localized strings, or public parameters changed.

## Design provenance

- Penpot file: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`)
- Page: 66 · FileSelect (`34bb0146-5016-80a7-8009-06632def04fc`)
- Issue flow board: `7a328fe9-730b-808a-8009-1fe1fcb3350b`
- Board documents source package → published `_content` static web asset → application base URI → resolved browser URL. This is an engineering architecture map, not a component visual redesign or a human designer sign-off.

## Evidence

- Focused renderer/contract tests: `FileSelectContractTests` — 28/28 passed.
- Release build `Bluent.UI`: 0 warnings, 0 errors.
- Release build `Bluent.UI.Demo.Pages`: 0 warnings, 0 errors.
- Release `dotnet publish` of `Bluent.UI.Demo`: succeeded.
- Published output inventory: all 14 expected SVGs present, non-empty; `pdf.svg` 1,291 bytes.
- Static asset validator: `scripts/quality/check_v3_fileselect_static_assets.py` passed against the publish output.
- Local HTTP smoke: `/components/file-selects` returned 200; `/_content/Bluent.UI/assets/file-types/pdf.svg` returned 200 with `image/svg+xml`.
- Live GitHub Pages check: domain-root asset URL returned 404; the same published asset under `/Bluent-V3-Demo/_content/.../pdf.svg` returned 200 with `image/svg+xml`.
- YAML parse and v3 quality-gate contract passed; docs/Skills/Markdown link checks passed.

## Deployment boundary / residual verification

The GitHub Pages deployment workflow is owned by the separate `vrassouli/Bluent-V3-Demo` repository (its only branch is `main`). This task changes only `vrassouli/Bluent`; no change was made to that separate deployment repository. The task adds a publish-output asset smoke gate to the Bluent v3 PR quality workflow. The live `/components/file-selects` route returned 404 during the pre-fix external check, so a post-deployment route/browser verification still needs to run after the change reaches the demo deployment. This evidence does not claim that a deployment was performed.

## Review

AI-performed source/API and focused contract review: public `GetIcon` signature and returned paths remain untouched; only the internal consumer path is base-aware. Existing `Icon` semantics, decorative `aria-hidden` wrapper, file list role, keyboard behavior, RTL layout, styles and localization are unchanged. No native screen-reader or pixel-diff result is claimed for this URL-only fix.