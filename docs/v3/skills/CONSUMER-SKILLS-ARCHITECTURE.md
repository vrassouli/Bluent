# Bluent 3.0 Consumer Skills architecture

## Status and scope

The consumer Skill bundle is a separately versioned developer artifact for applications that consume the released Bluent NuGet packages. Its compatibility baseline is Bluent 3.0.0 and .NET 10. It does not change the NuGet package version or the v3.0.0 tag.

Consumer Skills are intentionally separate from library-maintainer Skills:

- Consumer: select and compose public Bluent components/services in an application.
- Developer: change Bluent source, design assets, tests, release workflow and issue state.

A consumer agent must not need the Bluent repository, its task history, PRs or Penpot workspace to build an application.

## Progressive disclosure

The entry point is kept small:

1. SKILL.md provides the version guard, routing workflow and API safety rules.
2. COMPONENT-INDEX.md locates all 107 public consumer components across 65 package-scoped retrieval families.
3. DECISION-GUIDE.md maps user intent to component families and composition.
4. Only selected component, service, foundation and pattern references are loaded.
5. manifest.json is the machine-readable contract catalog and source evidence record.

The route ledger reconciles 141 compiled source records across 67 retrieval families. Exactly 107 entries are public consumer components: 103 have dedicated routes with direct API verification, and four are owner-composed consumer contexts. The manifest component set exactly matches the 107 public-candidate entries in the route ledger; there are no missing, partial, embedded-only or unresolved consumer routes. The remaining 34 compiled entries are individually dispositioned as non-standalone consumer types. Eight shared base contracts are separately cataloged.

The bundle covers 107 public consumer components across 101 component-reference files, 12 consumer services across five service-reference files, 17 application/composition pattern references, seven foundation references, and the Blazor InputBase binding contract. The 67 inventory families include two non-consumer families; they are not exposed as independently selectable widgets.

## Contract authority

The generator consumes the v3.0.0 public component inventory, compiled public API contracts, component route ledger, canonical component docs and source files. It records direct, inherited and cascading parameters, generic parameters, enum members, public methods, events, services and defaults.

Framework inheritance is explicit. Bluent input components that reach Microsoft.AspNetCore.Components.Forms.InputBase<TValue> expose Value, ValueChanged and ValueExpression; EditContext is supplied by EditForm and is not consumer-settable.

The compiled contract is authoritative for public names and CLR types. Source and canonical docs enrich behavior and examples. A public method is not automatically a supported consumer operation; only documented consumer methods are recommended.

## Bundle layout

~~~text
bluent-v3-consumer/
├── SKILL.md
├── COMPONENT-INDEX.md
├── DECISION-GUIDE.md
├── VERSION.md
├── INSTALL.md
├── manifest.json
├── manifest.schema.json
├── install.py
└── references/
    ├── component-*.md
    ├── pattern-*.md
    ├── foundations-*.md
    └── services-*.md
~~~

The generated directory is self-contained and has no absolute paths or dependency on the repository after extraction.

## Generation and quality gates

- scripts/skills/build_bluent_consumer_bundle.py: generates the base index, decision guide, component references and manifest.
- scripts/skills/enrich_bluent_consumer_bundle.py: adds verified consumer narrative, source defaults, generic contracts, service references and framework binding metadata.
- scripts/skills/validate_bluent_consumer_bundle.py: validates Agent Skill frontmatter, manifest schema, inventory coverage, every component reference, relative links, parameter names/types against compiled contracts, framework bindings and consumer-only content.
- scripts/skills/test_bluent_consumer_quality.py: negative tests prove the gate rejects missing references, altered API types, developer history and incomplete binding contracts.
- tests/ConsumerSkills/CompileFixture: independent Razor class library that references only NuGet 3.0.0 and compiles representative consumer pages and service registration.
- tests/ConsumerSkills/Evaluation: 15-scenario prompt pack, curated reference-answer fixture and deterministic rubric scorer. The reference fixture is not an AI capability result; an isolated fresh-agent run remains pending.

## Versioning and distribution

The GitHub release workflow is .github/workflows/consumer-skills-release.yml and publishes only the standalone Skill ZIP, manifest and checksum. The Skill bundle version is independent of Bluent NuGet version. A bundle release records:

- Skill version and source tag/commit.
- Exact verified NuGet package versions and target framework.
- Manifest schema version.
- Quality-gate and consumer fixture evidence.

Install by copying the full folder or running python install.py. The installer supports project/user scope for Codex/ChatGPT, Claude Code and Cursor-compatible skill directories. It never overwrites an existing installation unless --force is supplied.

A bundle release is a GitHub Release asset; no NuGet publish is required. Future Bluent releases must regenerate contracts from the new tag, rebuild the independent consumer fixture against the new package versions, rerun the quality gate and evaluation suite, and publish a new Skill bundle version.

## Release boundary

This bundle is verified for Bluent 3.0.0 only. Do not silently use it with a different package version. It is not a promise that post-v3.0.0 changes on the bluent-v3 integration branch are present in the stable NuGet package.

See [Consumer Skills Quality and Evidence Report](CONSUMER-SKILLS-QUALITY-REPORT.md) for the separate source/API, build, runtime, visual and AI-evaluation evidence.
