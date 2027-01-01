# Bluent design language

Bluent has its own public API, tokens, themes and composition contracts. Microsoft Fluent 2 is a visual/interaction reference only; never copy Fluent UI component names or parameters into Bluent Razor.

- Use a clear visual hierarchy with restrained primary/secondary actions.
- Use Card for genuinely separate content regions, not as a wrapper around every element.
- Prefer component-provided density and size variants over arbitrary compact CSS overrides.
- Prefer Bluent's shipped theme/tokens over hard-coded color, radius, shadow and typography values.
- Do not invent token names. Inspect the installed package's actual theme assets when a token or override is required.
- Keep Light/Dark, forced-colors and reduced-motion behavior intact.
- Prefer Stack, TileLayout, SplitPanelContainer and Spacer when they match the layout responsibility.
- Use CSS logical properties for custom layout glue. Avoid fixed dimensions unless the component contract defines them.
- Do not reproduce SplitPanelContainer/DockPanel resizing, menu positioning, overlay placement or component-owned overflow measurement in custom JavaScript.
- Custom HTML is appropriate for semantic content and application-specific structure, not as a replacement for an existing Bluent control or interaction pattern.
