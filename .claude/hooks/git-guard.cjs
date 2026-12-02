/**
 * Git guard: a PreToolUse hook on Bash that refuses git commands which change
 * the working tree, the index or the branch across the shared checkout.
 *
 * AGENTS.md "Story pipeline" (Epic 8 retro item 64) bans, in the shared
 * checkout: `git stash` in any form, `git checkout -- <path>`,
 * `git checkout <rev> -- <path>`, `git restore` (except
 * `git restore --staged <path>`, which only unstages), `git reset`,
 * `git clean`, and a branch change (`git switch`, `git checkout <branch>`).
 * In Story 8.2 a build ran `git stash`, and in Story 8.3 only the auto-mode
 * classifier stopped a `git checkout --`. The prose rule wasn't enough
 * (deferred-work.md, review of epic 8 retro item 64), so this hook enforces it
 * for every session and subagent in this repository, not only story steps.
 *
 * `permissions.deny` in `.claude/settings.json` blocks the plain prefixes too.
 * This hook covers what a prefix rule can't: the `--staged` exception,
 * `git -C <dir> ...` and other global options, env prefixes, and
 * `bash -c "..."`.
 *
 * It reads the command as a shell would split it: quoted text stays one word,
 * and a command starts after `;`, `&&`, `||`, `|`, `&`, `(` or a newline. Only
 * a word in command position counts as git, so a commit message that mentions
 * `git stash` is not refused. It fails open on a payload it can't parse.
 *
 * To undo a step's own changes without these commands, see AGENTS.md: save a
 * patch and `git apply -R` it.
 */

'use strict';

const fs = require('fs');

const WRAPPERS = new Set(['command', 'exec', 'nohup', 'sudo', 'time', 'xargs', 'env']);
const SHELLS = new Set(['bash', 'sh', 'zsh']);
// Global git options that take the next word as their value.
const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path']);

/** Split a shell command into commands, each a list of words. */
function commands(text) {
  const result = [];
  let words = [];
  let word = '';
  let inWord = false;
  const endWord = () => {
    if (inWord) words.push(word);
    word = '';
    inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length) result.push(words);
    words = [];
  };
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "'") {
      const close = text.indexOf("'", i + 1);
      const end = close === -1 ? text.length : close;
      word += text.slice(i + 1, end);
      inWord = true;
      i = end;
    } else if (ch === '"') {
      inWord = true;
      i += 1;
      while (i < text.length && text[i] !== '"') {
        if (text[i] === '\\' && i + 1 < text.length) i += 1;
        word += text[i];
        i += 1;
      }
    } else if (ch === '\\' && i + 1 < text.length) {
      if (text[i + 1] !== '\n') {
        word += text[i + 1];
        inWord = true;
      }
      i += 1;
    } else if (ch === '<' && text[i + 1] === '<' && text[i + 2] !== '<') {
      // A heredoc: its body is data, not commands. Skip to the line that ends it.
      const head = /^<<-?\s*(['"]?)([A-Za-z0-9_.-]+)\1/.exec(text.slice(i));
      if (!head) {
        word += ch;
        inWord = true;
        continue;
      }
      endCommand();
      const lineEnd = text.indexOf('\n', i);
      if (lineEnd === -1) {
        i = text.length;
        continue;
      }
      // The rest of the heredoc's own line is still commands.
      const after = text.slice(i + head[0].length, lineEnd);
      result.push(...commands(after));
      const body = text.slice(lineEnd + 1).split('\n');
      let skipped = lineEnd + 1;
      for (const line of body) {
        skipped += line.length + 1;
        if (line.replace(/^\t+/, '') === head[2]) break;
      }
      i = skipped - 1;
    } else if (ch === ' ' || ch === '\t') {
      endWord();
    } else if (';&|()\n'.includes(ch)) {
      endCommand();
    } else {
      word += ch;
      inWord = true;
    }
  }
  endCommand();
  return result;
}

function baseName(word) {
  return word.slice(word.lastIndexOf('/') + 1);
}

/** The reason to refuse one command's words, or null. */
function refusal(words) {
  let i = 0;
  // Skip env assignments and wrappers such as `env`, `command` or `xargs` and their flags.
  while (i < words.length) {
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i += 1;
    else if (WRAPPERS.has(baseName(words[i]))) {
      i += 1;
      while (i < words.length && words[i].startsWith('-')) i += 1;
    } else break;
  }
  if (i >= words.length) return null;
  const program = baseName(words[i]);
  if (SHELLS.has(program)) {
    // `bash -c "<script>"`, `bash -lc "<script>"`: check the script.
    for (let j = i + 1; j < words.length - 1; j += 1) {
      if (/^-[a-z]*c[a-z]*$/.test(words[j])) return refusalIn(words[j + 1]);
    }
    return null;
  }
  if (program !== 'git') return null;
  i += 1;
  while (i < words.length && words[i].startsWith('-')) {
    i += GIT_OPTIONS_WITH_VALUE.has(words[i]) ? 2 : 1;
  }
  const sub = words[i];
  const rest = words.slice(i + 1);
  switch (sub) {
    case 'stash':
      return '`git stash` in any form';
    case 'reset':
      return '`git reset`';
    case 'clean':
      return '`git clean`';
    case 'switch':
      return 'a branch change (`git switch`)';
    case 'checkout':
      return '`git checkout` (a path restore or a branch change)';
    case 'restore': {
      const staged = rest.some((w) => w === '--staged' || /^-[A-Za-z]*S[A-Za-z]*$/.test(w));
      const worktree = rest.some((w) => w === '--worktree' || /^-[A-Za-z]*W[A-Za-z]*$/.test(w));
      return staged && !worktree ? null : '`git restore` without `--staged`';
    }
    default:
      return null;
  }
}

function refusalIn(text) {
  for (const words of commands(text)) {
    const reason = refusal(words);
    if (reason) return reason;
  }
  return null;
}

function readStdin() {
  if (process.stdin.isTTY) return '';
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  let payload;
  try {
    payload = JSON.parse(readStdin() || '{}');
  } catch {
    return;
  }
  const command = payload && payload.tool_input && payload.tool_input.command;
  if (typeof command !== 'string') return;
  const reason = refusalIn(command);
  if (!reason) return;
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason:
          `Refused by .claude/hooks/git-guard.cjs: ${reason} changes git state across the shared checkout, ` +
          'which AGENTS.md "Story pipeline" bans (Epic 8 retro item 64). `git restore --staged <path>` is allowed. ' +
          'To undo your own changes, save them as a patch and `git apply -R` it; for anything else, ask the user.',
      },
    }),
  );
}

if (require.main === module) main();

module.exports = { commands, refusalIn };
