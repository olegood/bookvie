"""The git guard hook and deny rules (deferred from the review of epic 8 retro item 64).

AGENTS.md "Story pipeline" bans tree-wide git state changes in the shared
checkout. `.claude/hooks/git-guard.cjs` enforces it as a PreToolUse hook on
Bash, and `permissions.deny` in `.claude/settings.json` blocks the plain
prefixes. These tests feed the hook the payload Claude Code sends and read its
decision.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[2]
HOOK = REPO_ROOT / ".claude" / "hooks" / "git-guard.cjs"
SETTINGS = REPO_ROOT / ".claude" / "settings.json"

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="needs node")


def _decision(command: str) -> str:
    payload = json.dumps({"tool_name": "Bash", "tool_input": {"command": command}})
    done = subprocess.run(
        ["node", str(HOOK)], input=payload, capture_output=True, text=True, check=True
    )
    if not done.stdout.strip():
        return "allow"
    output = json.loads(done.stdout)["hookSpecificOutput"]
    assert output["hookEventName"] == "PreToolUse"
    assert "AGENTS.md" in output["permissionDecisionReason"]
    return output["permissionDecision"]


@pytest.mark.parametrize(
    "command",
    [
        "git stash",
        "git stash list",
        "git stash push frontend/src",
        "git -C frontend stash",
        "git --no-pager -c core.pager=cat checkout main",
        "git checkout -- frontend/src/App.tsx",
        "git checkout HEAD~1 -- frontend/src/App.tsx",
        "git checkout master",
        "git checkout -b another",
        "git switch master",
        "git restore frontend/src/App.tsx",
        "git restore --source=HEAD~1 frontend/src/App.tsx",
        "git restore --staged --worktree frontend/src/App.tsx",
        "git reset",
        "git reset --hard",
        "git clean -fd",
        "/usr/bin/git clean -n",
        "GIT_DIR=.git git reset",
        "env FOO=1 git stash",
        "cd backend && git stash",
        "git diff; git stash pop",
        "git status | cat && git reset --hard",
        'bash -c "git stash"',
        "bash -lc 'cd frontend && git checkout -- .'",
        "git commit -F - <<EOF\nmessage\nEOF\ngit stash",
    ],
)
def test_the_hook_denies_a_tree_wide_git_change(command: str) -> None:
    assert _decision(command) == "deny", command


@pytest.mark.parametrize(
    "command",
    [
        "git status",
        "git diff --stat",
        "git log --oneline | head",
        "git add a.py && git commit -q -m x",
        "git restore --staged a.py",
        "git restore -S a.py",
        "git worktree add ../bookvie-skill",
        "git apply -R story.patch",
        'git commit -m "docs: ban git stash and git reset"',
        "echo git stash",
        "git commit -F - <<'EOF'\ngit stash is banned\nEOF",
        "grep -rn 'git checkout --' AGENTS.md",
    ],
)
def test_the_hook_allows_everything_else(command: str) -> None:
    assert _decision(command) == "allow", command


def test_the_hook_fails_open_on_a_payload_it_cant_read() -> None:
    for raw in ("", "not json", json.dumps({"tool_name": "Bash", "tool_input": {}})):
        done = subprocess.run(
            ["node", str(HOOK)], input=raw, capture_output=True, text=True, check=True
        )
        assert done.stdout == "", raw


def test_settings_run_the_hook_on_bash_and_deny_the_plain_prefixes() -> None:
    settings = json.loads(SETTINGS.read_text("utf-8"))
    commands = [
        hook["command"]
        for entry in settings["hooks"]["PreToolUse"]
        if "Bash" in entry["matcher"].split("|")
        for hook in entry["hooks"]
    ]
    assert any("git-guard.cjs" in command for command in commands), commands
    deny = set(settings["permissions"]["deny"])
    for prefix in ("stash", "reset", "clean", "switch", "checkout"):
        assert f"Bash(git {prefix} *)" in deny, prefix
