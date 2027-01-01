# Install the Bluent 3 Consumer Skill

Copy the complete bluent-v3-consumer directory; do not copy individual references.

| Agent client | Project-level location |
|---|---|
| Codex / ChatGPT desktop | .agents/skills/bluent-v3-consumer/ |
| Claude Code | .claude/skills/bluent-v3-consumer/ |
| Cursor | .cursor/skills/bluent-v3-consumer/ or .agents/skills/bluent-v3-consumer/ |
| Other compatible clients | Use the client's documented project skill directory |

User-level locations: ~/.agents/skills/bluent-v3-consumer/ for Codex/ChatGPT desktop, ~/.claude/skills/bluent-v3-consumer/ for Claude Code, and ~/.cursor/skills/bluent-v3-consumer/ for Cursor.

## Standard and client compatibility

This bundle follows the open [Agent Skills specification](https://agentskills.io/specification): required YAML frontmatter in SKILL.md, with references loaded progressively.

- Codex and ChatGPT: project .agents/skills/ or user ~/.agents/skills/.
- Claude Code: project .claude/skills/ or user ~/.claude/skills/.
- Cursor: project .agents/skills/ or .cursor/skills/; user ~/.agents/skills/ or ~/.cursor/skills/.

Official client documentation:
- [Codex and ChatGPT Skills](https://learn.chatgpt.com/docs/build-skills)
- [Claude Code Skills](https://code.claude.com/docs/en/skills)
- [Cursor Agent Skills](https://cursor.com/docs/context/skills)

To update, replace the entire folder and restart/refresh the client if it does not rediscover the Skill. Check VERSION.md against the consuming project's actual NuGet versions. This bundle is verified for Bluent 3.0.0 and .NET 10 only.

## Installer

The bundle includes a local installer. From the extracted bundle directory:

~~~powershell
python install.py --agent codex --scope project --target-root C:/path/to/app
python install.py --agent all --scope user
~~~

Use --force only when intentionally replacing an existing installation. Manual copy remains supported.


Cursor also discovers the shared .agents/skills directory. The --agent all installer mode places one shared copy for Codex/ChatGPT/Cursor plus one Claude Code copy to avoid duplicate discovery.


## Update and rollback

Before replacing an existing installation, back up the complete `bluent-v3-consumer` directory and note its `VERSION.md` value. Install each release as a complete directory; do not overlay a new release onto old files, because removed references can otherwise remain discoverable.

To update, install the new version into a clean destination or use `--force` after taking the backup. The installer replaces the existing directory and does not retain a backup. To roll back, remove the new directory and restore the complete saved directory from the previous release, then reload the agent client so it rescans the Skill.

The current bundle is verified only for Bluent NuGet version `3.0.0`. A different 3.0.x patch or major version requires an explicitly updated compatibility declaration and revalidation; do not assume compatibility from the version prefix.
