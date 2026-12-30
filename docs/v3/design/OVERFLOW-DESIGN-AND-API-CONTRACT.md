# Overflow — design and API contract (#472)

> **Unreleased engineering proposal.** This is a composition contract for the existing abstract base, not a visual specification for a new standalone widget. The delegated one-issue exception is recorded in [#552](https://github.com/vrassouli/Bluent/issues/552) and scoped in [#472](https://github.com/vrassouli/Bluent/issues/472).

## Design provenance

- Working file: [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Working page: 00 · Foundation research (#417), page ID 0:1.
- Editable boards:
  - [Composition and inherited API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-204) — node 413:204.
  - [Measurement and lifecycle](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-236) — node 413:236.
  - [Accessibility, keyboard and ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=413-268) — node 413:268.
- Penpot was not connected to the correct Bluent v3 working file in this session, so the repository-approved Figma fallback was used.
- The Figma Starter file already contained three pages and rejected creation of a fourth page. The three boards were therefore placed on unused canvas of the existing Foundation research page. This is an editable engineering proposal, not independent human designer approval, delegated design acceptance, or a pixel-diff baseline.

## Problem and Fluent 2 crosswalk

The source type named Overflow is an abstract host base. It is not equivalent to a standalone consumer control with its own Size, Appearance, Disabled or selection variants. The relevant Fluent-aligned behavior is the host's adaptive command/tab overflow pattern: visible primary items remain in their host, trailing items become accessible menu entries, and the menu is surfaced through the shared Popover/MenuList stack.

Bluent's deliberate composition is:
- Toolbar + ToolbarButton / ToolbarDivider for command overflow.
- TabList + Tab for tab overflow.
- One retained Popover/MenuList surface for the alternate item representation.
- One Overflow-owned measurement lifecycle; host-specific semantics and keyboard behavior stay with the host and shared interaction primitives.

This is a Bluent-specific abstraction. The boards do not claim a one-to-one Fluent Web Components class or a pixel-equivalent implementation.

## API boundary

Preserve the current public abstract Bluent.UI.Components.Overflow type and its direct parameters:

| Member | Contract |
|---|---|
| ChildContent | RenderFragment?, default null. |
| Orientation | Orientation, default Horizontal. |
| Inherited Bluent members | Remain inherited from BluentUiComponentBase; no new Tooltip or common base behavior. |

Preserve OverflowItemComponentBase, OverflowRenderContext, all consumer types and all existing public signatures. No public Overflow constructor/instantiable markup, Size, Appearance, Shape, Disabled, events, value binding, keyboard parameter or new global tokens are proposed.

## Interaction model

| Concern | Contract / owner |
|---|---|
| Primary item render | OverflowRenderContext(false) |
| Menu item render | OverflowRenderContext(true) inside Popover > Surface > MenuList |
| Trigger name | Concrete host supplies More commands / More tabs |
| Expanded state, placement, dismissal, focus return | Shared Popover and trigger Button |
| Menu keyboard traversal | MenuList |
| Panel-tab arrow/Home/End behavior | TabListKeyboardInterop |
| Item command / selected state | Concrete ToolbarButton / Tab host logic |
| Resize observation | One Overflow JS instance per host |
| Menu subtree mutation observation | Same Overflow JS instance |
| Resource cleanup | Overflow JS dispose() before JS object/module reference release |
| RTL geometry | Computed direction + logical inline padding; portal placement still needs real-browser verification |

The trigger remains outside the semantic tablist. Overflow does not register document-global key listeners, replace MenuList navigation, or create a second popup/focus engine.

## State matrix and non-applicable variants

The three boards describe host anatomy, geometry/lifecycle and interaction ownership. They intentionally do not invent independent Overflow size/appearance/disabled/selected states.

| State axis | Applies to Overflow itself? | Required evidence |
|---|---|---|
| Host fits / host overflows | Yes | Real resize measurement, trigger visibility and matching primary/menu trailing set |
| Horizontal / vertical | Yes | Both axes and placements through actual consuming hosts |
| Menu closed / open / dismissed | Delegated | Shared Popover runtime, Escape and focus restoration |
| Trigger rest / hover / focus / pressed | Inherited | Button behavior and host-specific accessible name |
| Disabled / selected / checked item | No independent base state | Concrete consumer owns item state |
| Small / medium / large | No independent base size | Concrete consumer owns sizing |
| Light / dark | Inherited from consumer/theme | Runtime theme tokens in consumer fixtures |
| RTL / LTR | Geometry and popup placement | Runtime geometry and placement in both directions |
| Reduced motion / forced colors | Inherited from shared primitives and styles | Separate browser emulation/native OS evidence |

## Compatibility and implementation decision

The source inventory identified no direct public API delta for this base. The verified implementation defect for this task is resource ownership: the original JavaScript created a ResizeObserver without retaining it and had no JS dispose() method; the .NET wrapper released its proxy without calling cleanup on the JS object. The v3 task change retains both observers, disconnects them idempotently and invokes JS cleanup before releasing the object and module references.

This preserves the abstract CLR shape, parameters and consumer markup. No 2.x documentation or released asset is modified.
