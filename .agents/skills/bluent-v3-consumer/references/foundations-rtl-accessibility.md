# RTL, localization, responsive behavior and accessibility

## RTL and localization

- Set document language and direction at the application root, for example lang="fa" and dir="rtl" for Persian.
- Use the documented culture/value contract for date, time, numeric and masked values. Do not assume every date component supports Jalali values.
- Prefer logical CSS properties. Do not mirror icons, keyboard order or interaction flow mechanically.
- Validate both fa-IR and an LTR culture.

## Responsive behavior

- Prefer component-owned responsive behavior and layout primitives over hard-coded breakpoints.
- Test narrow widths and long localized labels in menus, dialogs, drawers, grids and docked workspaces.
- Use MediaQuery only according to its documented breakpoint/lifecycle contract.

## Accessibility

- Preserve native semantics and the role/accessible-name ownership documented by each component.
- Provide accessible names for icon-only actions and labelled inputs.
- Preserve keyboard ownership: Tree owns Tree navigation; MenuList owns menu keyboard behavior; TabList/MDI components own their documented tab interactions.
- Do not add duplicate roles, tabindex values, focus managers or live regions when Bluent already owns them.
- Keep focus restoration and dismissal with the service/component that owns the overlay.
- Respect reduced motion and forced-colors. Browser emulation is not native OS contrast-mode or spoken screen-reader acceptance.

Verify keyboard-only use, focus visibility, accessible names, validation announcements, RTL/LTR direction, responsive widths and Light/Dark themes. Record runtime/assistive-technology checks separately from source or compile checks.
