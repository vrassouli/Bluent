# Issue #424 — legacy CSS custom-property override audit

**Pinned sources:** 2.x dde46873cbc5cd388b91e73bfa7ef199267e0136 (origin/dev) and v3 1b111fd666d3b0e6ed73decfa91a54a8b63ec9b6 (origin/bluent-v3).

**Purpose:** explain the 12 custom-property names present in the 2.x compiled component stylesheet but absent by the same name from the v3 compiled stylesheet. This is a source/override compatibility audit, not a claim that all 12 names were documented public CSS APIs.

## Method and evidence boundary

1. The names were taken from the pinned compiled CSS lexical inventory in css-migration-impact-ledger.md.
2. Each name was traced in the pinned 2.x component SCSS, then checked against current v3 component SCSS.
3. The pinned 2.x Demo, Demo.Pages, samples and docs were searched for explicit consumer declarations/overrides of these exact names; no references were found in those tracked consumer fixtures.
4. The current source shows most were declared on component roots and consumed by component-owned selectors. This makes them technically overridable by a consumer stylesheet, even where they were never documented as a supported public customization contract.
5. A missing same-name declaration in the v3 bundle does not prove whether an external application overrides it. External repositories are not present in this audit. Such an app must search its own CSS/SCSS for these names before upgrading.

No product compatibility aliases are added by this audit. Do not assume similarly named v3 variables are semantically equivalent.

## Per-property findings

| 2.x property | 2.x source role | v3 source disposition | Classification and migration action |
| --- | --- | --- | --- |
| --bui-checkbox-indicator-backgroundColor | Internal checkbox indicator background variable used by state-specific SCSS. | No same-name v3 variable. v3 styles set indicator state backgrounds directly from theme roles; --bui-checkbox-indicator-size is a separate size control, not a color replacement. | **Undocumented internal override hook; no 1:1 replacement.** If an app overrides it, rebuild the intended checked/indeterminate/disabled appearance against the current rendered state and verify Light/Dark, forced colors and focus. Do not map it to the size variable. |
| --bui-checkbox-indicator-borderColor | Internal checkbox indicator border variable used by state-specific SCSS. | No same-name v3 variable; border behavior is authored in the current state rules. | **Undocumented internal override hook; no 1:1 replacement.** Search app styles and retest each state rather than applying a guessed neutral/brand token globally. |
| --bui-checkbox-indicator-color | Internal checkbox indicator foreground/checkmark color variable. | No same-name v3 variable; current rules provide the indicator foreground from the component/theme state styling. | **Undocumented internal override hook; no 1:1 replacement.** Recreate only a verified app-specific visual requirement and check contrast/forced-colors behavior. |
| --bui-slider-direction | RangeSlider gradient direction used to orient the old progress/fill gradient (horizontal direction in the old stylesheet). | No same-name v3 variable. Current Slider/RangeSlider source authors orientation-specific gradient behavior explicitly; the old variable does not have a proven 1:1 alias. | **Undocumented internal layout hook; behavior is now orientation-owned.** Do not substitute a generic CSS angle or a similarly named property. Rebuild a custom track only after checking the public orientation contract, vertical mode and RTL. |
| --tag-dismiss-font-size | Tag dismiss icon font size; old default was 20px. | No same-name v3 variable. The dismiss visual uses the shared --tag-icon-size (16px default), which also affects other Tag icons and dimensions. | **Split/changed semantics; not a 1:1 replacement.** An app that separately tuned the dismiss glyph must re-check the actual current dismiss icon and may need scoped consumer CSS. Do not change --tag-icon-size globally unless changing all Tag icons is intended. |
| --tag-font-size | Despite its name, the pinned 2.x Tag title rule consumed this value as font-weight, not font-size. | No same-name v3 variable; title inherits the root Tag font weight. | **Legacy naming/semantic mismatch; no direct alias.** Do not map it to v3 font-size. Recreate a weight override only after inspecting the intended title and current root inheritance. |
| --tag-icon-font-size | Old Tag icon glyph font size; default 20px. | No same-name v3 variable. v3 uses --tag-icon-size for inline size, block size and font size (16px default). | **Approximate related token, changed scope/default.** --tag-icon-size is the nearest control, but it changes glyph size and icon box geometry together and also affects the dismiss icon. Verify before using it as a migration substitute. |
| --tag-line-height | Old Tag title line-height variable. | No same-name v3 variable; title inherits the root Tag line-height. The default line-height source remains aligned, but per-title override semantics are not separate. | **Inherited instead of independently exposed.** An app-specific override needs a scoped style on the intended title/content, after confirming the current rendered structure. |
| --tag-space | Old Tag content spacing variable used for both inline padding and child gap (7px default). | No same-name v3 variable. v3 splits padding into --tag-inline-padding and uses --spacingHorizontalS for the internal gap; dismiss margins are separately calculated. | **One old control became multiple layout decisions.** Do not map one old value to both new controls without deciding whether the old override meant padding, icon/text gap, or both. Retest long labels, dismiss, narrow widths and RTL. |
| --tree-item-level | Declared as 1 on the old Tree root, but no consuming var(--tree-item-level) use was found in the pinned component SCSS. | No same-name v3 variable. | **Unused declaration in inspected v2 source.** Removing this declaration has no demonstrated default-rendering effect. A consumer override of this unused variable also had no demonstrated effect in the inspected source; still search the app for independent custom selectors that happen to use the name. |
| --wizard-icon-size | Wizard step icon dimensions and connector geometry; old default 25px. | No same-name v3 variable. v3 exposes --wizard-step-size (32px default) and derives icon/connector sizing from the new step box. | **Approximate structural successor, changed default/meaning.** --wizard-step-size controls the whole step geometry, not just the old icon. Do not assume 25px remains the new default; re-check connector alignment and horizontal/vertical modes. |
| --wizard-spacing | Old 7px spacing variable shared by several Wizard gaps and paddings. | No same-name v3 variable. v3 uses --wizard-step-gap (12px default) for step separation plus distinct internal spacing values. | **One old shared value split into multiple layout values.** --wizard-step-gap is only the closest step-gap control, not a complete replacement for all old padding/gap uses. Rebuild intentional overrides per region and verify responsive/RTL layout. |

## Consumer upgrade procedure

For each app being upgraded:

1. Search its own CSS, SCSS, Razor style attributes and generated theme overrides for all 12 exact names above.
2. If there are no references, no app-side action is demonstrated by this audit; still run the target app's visual smoke because component DOM/layout also changed independently of these properties.
3. If a reference exists, identify which old sub-element/state it intended to control. Do not mechanically rename a property to a similarly named v3 token.
4. Recreate the styling against the current v3 component output using a consumer-owned wrapper and narrowly scoped CSS where appropriate. Prefer documented public component parameters/tokens if they express the same intent.
5. Verify computed styles and rendered behavior in the application's supported Light/Dark themes, LTR/RTL, responsive widths, keyboard/focus states and forced-colors environment where applicable.
6. Record any unresolved mapping as Unknown until the consumer test proves the intended behavior.

## Conclusion

The 12 names are absent by identical spelling from the v3 compiled stylesheet, but the pinned repository evidence does not establish them as documented public CSS APIs or show use in the pinned first-party consumer fixtures. Most were internal component custom properties and therefore technically overridable. Their removal/rework can still affect an external app that explicitly targeted them. Some have no equivalent; others are split, inherited or structurally changed. The migration guide must therefore recommend app-local search and semantic re-authoring, not claim blanket compatibility and not invent aliases.

**No compatibility alias, component source or stable 2.x asset was changed by this audit.**