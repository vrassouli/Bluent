# XScale — design and API contract (#535)

> Editable AI-authored engineering proposal for unreleased Bluent v3; not independent human designer sign-off or pixel-diff certification.

## Owned design source

- Penpot file: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000
- Page 128: XScale axis contract, 0d68bf3d-d0b1-80ec-8009-1ea47151342b
- Board A: XScale axis behavior, API & accessibility, 0d68bf3d-d0b1-80ec-8009-1ea47b3497cf
- Board B: Numeric scatter & RTL axis states, 0d68bf3d-d0b1-80ec-8009-1eb3653b3bcd
- View: https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=0d68bf3d-d0b1-80ec-8009-1ea47151342b

The boards document the source-backed parameter API, Chart.js canvas ownership, same-instance updates, per-axis uniqueness, category and numeric Scatter examples, RTL data-order boundary and parent-owned accessibility/theme behavior.

## API contract

Preserve exactly the inherited Scale parameters: Display : bool = true and Text : string? = null. Chart remains the required cascading parent. XScale has no extra parameter, event, callback, binding, child content, markup, role, focus stop or keyboard behavior.

Preserve the existing public ChartScale constructor, Key/Display/Title getters and serialized option shape. Its Display and Title retain public getters and internal mutation setters, preserving the existing public read-only API and JSON payload. No additional public CLR type is introduced.

## Lifecycle contract

1. OnInitialized validates Chart and registers one ChartScale("x", Display, Text).
2. OnParametersSet mutates that same scale object. It must not remove/re-add or append a replacement.
3. A non-empty nested ChartTitlePlugin is also updated in place. Empty/null text omits the optional Title; later non-empty text restores it.
4. Dispose removes the actual registered scale once, clears its reference and is idempotent, including before successful registration.
5. A second distinct XScale on the same Chart is rejected because the Chart.js scale map is keyed by x. YScale retains key y and uses the same shared lifecycle.

This addresses the stale dynamic Scale configuration risk from #411 while preserving current consumer markup.

## Data, direction and accessibility

- Dataset children and Chart own category keys/order; XScale does not introduce a second sort.
- Scatter uses existing ChartType.Scatter and ScatterData<TX,TY> pairs. Chart.js determines numeric scale behavior from the dataset; XScale only configures the x-axis presentation.
- RTL does not reverse numeric observations or category order. Do not invent unsupported axis rtl/textDirection settings.
- XScale creates no DOM, ARIA widget, focus, keyboard or pointer model. Chart owns accessible naming, keyboard point navigation, live announcements and semantic data alternatives. The parent Chart.js adapter re-establishes the JS-owned canvas keyboard metadata and hidden help/status nodes after configuration rerenders; it must do so idempotently and retain the active selection so InteractiveWebAssembly cannot lose keyboard access.
- Chart owns Fluent theme roles, responsive sizing, Forced Colors and Reduced Motion. No XScale-only CSS, JS, tokens, localization or dependency.

Acceptance compares Scale/XScale/YScale/ChartScale/Chart and the existing Chart.js adapter against both Page 128 boards, then verifies the production InteractiveServer and InteractiveWebAssembly runtime paths. Dedicated Chrome and Edge WebAssembly probes pass 12/12 each, including deliberate keyboard-metadata removal/recovery after host rerenders, live same-instance scale updates, RTL, numeric order and responsive sizing. Browser emulation is not native OS/AT acceptance.
