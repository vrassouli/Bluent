#!/usr/bin/env python3
from __future__ import annotations
import argparse
import shutil
from pathlib import Path

AGENTS = {
    "codex": { "project": Path(".agents/skills"), "user": Path.home() / ".agents/skills" },
    "claude": { "project": Path(".claude/skills"), "user": Path.home() / ".claude/skills" },
    "cursor": { "project": Path(".cursor/skills"), "user": Path.home() / ".cursor/skills" },
}

def main():
    parser = argparse.ArgumentParser(description="Install the Bluent 3 Consumer Agent Skill.")
    parser.add_argument("--agent", choices=["codex", "claude", "cursor", "all"], default="codex")
    parser.add_argument("--scope", choices=["project", "user"], default="project")
    parser.add_argument("--target-root", type=Path, default=Path.cwd(), help="Project root when scope=project.")
    parser.add_argument("--force", action="store_true", help="Replace an existing destination.")
    args = parser.parse_args()
    source = Path(__file__).resolve().parent
    # Cursor also discovers .agents/skills; install one shared copy instead of a duplicate .cursor/skills copy.
    agents = ["codex", "claude"] if args.agent == "all" else [args.agent]
    failures = 0
    for agent in agents:
        root = args.target_root.resolve() if args.scope == "project" else Path.home()
        destination = (root / AGENTS[agent][args.scope] / "bluent-v3-consumer").resolve()
        if destination == source:
            print(f"{agent}: already installed at {destination}")
            continue
        if destination.exists():
            if not args.force:
                print(f"{agent}: skipped existing destination {destination}; pass --force to replace")
                failures += 1
                continue
            shutil.rmtree(destination)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(source, destination, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        print(f"{agent}: installed to {destination}")
    return 1 if failures else 0

if __name__ == "__main__":
    raise SystemExit(main())
