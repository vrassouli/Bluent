# Bluent v3 Containers — Issue #544

> **Completed and merged into bluent-v3 via PR #712 on 2026-12-19 (merge commit 91da3514b3c05e709580e0c496612c76ce08e291).** Issue #544 is Closed and Project #5 is Done. This remains an unreleased v3 API; existing 2.x documentation and NuGet packages remain authoritative for released consumers. Never recommend installing an unreleased package.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/544
- Canonical reference: ../../../docs/v3/components/containers.md
- Design/API contract: ../../../docs/v3/design/CONTAINERS-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: ../../../docs/v3/design/CONTAINERS-API-ASSET-INVENTORY.md
- Migration: M112 in ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Penpot: Bluent v3 Design System, page 127, 0d68bf3d-d0b1-80ec-8009-1e9aecc89aa0; boards 0d68bf3d-d0b1-80ec-8009-1e9aecfa1d33, 0d68bf3d-d0b1-80ec-8009-1e9aeed719cb, 0d68bf3d-d0b1-80ec-8009-1e9af014eb6f. Editable AI-authored engineering design proposal, not independent human sign-off.
- Source: src/Bluent.UI/Components/ContainersComponent/
- DI registration: src/Bluent.UI/Extensions/ServiceCollectionExtensions.cs
- Demo: /components/containers, src/Bluent.UI.Demo.Pages/Pages/Components/ContainersShowcase.razor
- Focused tests: tests/RegexSampleGeneratorTest/ContainersHostTests.cs
- Evidence: ../../../docs/v3/quality/evidence/issue-544/README.md

## Public contract

- Package/namespace: Bluent.UI / Bluent.UI.Components.
- Containers derives from ComponentBase.
- Preserve the parameterless composition-only component; it has no direct parameters, child-content slots, public methods, events, callbacks or binding.
- The five child hosts are exactly Dialog, Drawer, Popover, Tooltip and Toast.
- Consumers inject the public IDialogService, IDrawerService, IPopoverService, ITooltipService and IToastService; Containers is not a generic public overlay service.
- Preserve AddBluentUI(ServiceLifetime lifetime = ServiceLifetime.Scoped) and the default Scoped behavior. Other service lifetimes are not verified as supported for a shared interactive host.
- Public service interfaces are caller-facing request contracts, not verified custom host implementation extension points.

## Runtime and lifecycle

- Enforce one Containers host per DI scope using the internal scoped ContainersHostRegistry. Do not expose registry/lease as public API.
- A duplicate host must fail fast with a useful InvalidOperationException; disposing a host releases the idempotent lease so a later root can mount.
- Registry ownership is distinct from child host ownership. Dialog/Drawer/Popover/Tooltip/Toast continue to own their own event subscriptions, pending requests, JS references, timers and cleanup.
- Put one host in the active interactive root layout, not on each route or inside overlay content.
- Static SSR alone is not an interactive overlay host. Verify InteractiveServer and WebAssembly; treat prerender as separate from the attached interactive renderer.
- Containers adds no DOM semantics, focus stop, keyboard handler, ARIA role/name, theme or independent CSS/JS/token asset. Child surfaces own those contracts.
- Never claim screen-reader, native OS contrast, full browser runtime or design pixel parity without recorded evidence.

## Verification

From repository root:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~ContainersHostTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Interactive.Client/Bluent.UI.Demo.Interactive.Client.csproj -c Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    dotnet build Bluent.sln -c Release --no-restore -warnaserror
    dotnet test Bluent.sln -c Release --no-build

Record exact commit, command exit status, focused/full test counts, renderer mode, browser and viewport, theme/direction, console/network errors and retained evidence. Local build/test is not hosted exact-head CI.

## Workflow and release boundary

Use the real GitHub Project #5 Status sequence Backlog → Ready → In progress → Review → Done. Do not use labels as status substitutes. Move to Review only after a PR to bluent-v3, exact-head CI and retained evidence are ready. Done requires accepted merge into bluent-v3. All work remains isolated to v3/issue-544-containers; never merge to Dev/main, change 2.x, publish NuGet, tag or deploy.
