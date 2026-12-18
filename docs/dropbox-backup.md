# Backing up to Dropbox, and restoring

bookvie keeps your library on this computer. This guide sets up backups to bookvie's own folder in your Dropbox, which you run by hand, and covers getting the library back from a backup through an agent in Claude Code.

The Dropbox side is a second command, `bookvie-dropbox`, installed with bookvie. It is an MCP server that Claude Code starts by itself, with three tools. `upload_backup` uploads a daily backup from `~/bookvie-backups`, checks that Dropbox's copy matches the file, and only then deletes the oldest daily backups beyond 3. A failed or mismatched upload deletes no older backup, though a mismatch may already have replaced that day's copy. It never uploads from `~/bookvie-backups-dev`, the folder of a `--dev` server. `list_backups` and `download_backup` list and download the backups in Dropbox for a restore (see Restoring).

One project skill, [`bookvie-backup`](../.claude/skills/bookvie-backup/SKILL.md), makes a backup run: run `/bookvie-backup` in Claude Code from this repo whenever you want an off-machine copy. Nothing runs it on a schedule.

An agent can restore your library only through bookvie's own tools, and only after two confirmations it can't skip. bookvie saves a safety copy of your current library first, so a restore can always be undone.

## Setup

Do these steps once, in this order.

### 1. Register bookvie's Dropbox app

bookvie uses its own Dropbox app, which you register yourself, so only bookvie's folder in your Dropbox is ever reachable.

1. Open the [Dropbox App Console](https://www.dropbox.com/developers/apps) and choose **Create app**.
2. Choose **Scoped access**, then **App folder** access, not Full Dropbox.
3. Name the app `bookvie`. Dropbox names the app's folder after it, so the backups go into `/Apps/bookvie/` in your Dropbox, in its `.backups` folder.
4. On the app's **Permissions** tab, tick these three scopes and choose **Submit**: `files.metadata.read`, `files.content.read` and `files.content.write`.
5. On the **Settings** tab, under **OAuth 2**, add this redirect URI, exactly: `http://127.0.0.1:8790/dropbox-auth`. Leave **Allow public clients (Implicit Grant & PKCE)** on. bookvie-dropbox signs in with PKCE, so it needs no app secret, and you never copy one anywhere.
6. Check the **App key** on the **Settings** tab. `APP_KEY` in `backend/bookvie_dropbox/dropbox_api.py` already holds bookvie's registered app's key. If you registered a new app, set `APP_KEY` to its key and commit that change so a later checkout keeps it. An app key isn't a secret. Then reinstall bookvie, which puts `bookvie-dropbox` on your PATH beside `bookvie`:

```sh
npm run install:local
```

### 2. Sign in

```sh
bookvie-dropbox auth
```

It opens Dropbox in your browser. Choose **Allow**, and the browser shows a page saying you can close the tab. bookvie-dropbox keeps the sign-in only in your macOS Keychain, under `bookvie-dropbox`. It never prints the sign-in or writes it to a file. Running `auth` again replaces the sign-in.

### 3. Add both MCP servers to Claude Code

Claude Code needs bookvie's tools and bookvie-dropbox's, both added for your user, so they work from any folder. bookvie's server is the running app. If you already added it from the README's Agent tools section, skip this line. The list in step 4 shows `bookvie` when it's there:

```sh
claude mcp add --transport http --scope user bookvie http://127.0.0.1:8765/mcp
```

bookvie-dropbox is a command that Claude Code starts, so it needs the command's absolute path. Find it:

```sh
which bookvie-dropbox
```

Then add it with that path. For a path of `/Users/<you>/.local/bin/bookvie-dropbox`:

```sh
claude mcp add --scope user bookvie-dropbox -- /Users/<you>/.local/bin/bookvie-dropbox serve
```

### 4. Check them

```sh
claude mcp list
```

Both `bookvie` and `bookvie-dropbox` should read as connected. bookvie must be running for `bookvie` to connect.

### Your first run

Back up once by hand, so you see a run work. In Claude Code, in this repo, run:

> /bookvie-backup

If bookvie isn't running, the skill starts it, as the other bookvie skills do; Claude Code asks you to allow its commands. If bookvie started after the Claude Code session did, the skill asks you to run `/mcp` in Claude Code, pick `bookvie` and choose reconnect. It then answers in one line, for example "Uploaded bookvie-backup-2026-11-22.zip · 1 copy in Dropbox". Your Dropbox now holds the file in `/Apps/bookvie/.backups` (in Finder, `~/Dropbox/Apps/bookvie/.backups/`, a hidden folder: press Command-Shift-. to show it).

Run `/bookvie-backup` a second time, without changing anything in bookvie. It answers "Nothing new since the last upload; skipped.", and uploads nothing. A line that starts with "Failed:" says what went wrong and how to fix it; the entries below have more.

### Troubleshooting the setup

#### `dropbox_signin`: the Dropbox sign-in expired or is missing

The Backup page shows "Dropbox backup: failed … · Dropbox sign-in expired. Nothing in Dropbox was deleted. Run bookvie-dropbox auth in Terminal."

`upload_backup` answers `dropbox_signin` when Dropbox refuses bookvie-dropbox's sign-in, or when the Keychain has none or can't be read (it's locked, or access was denied). Nothing was uploaded or deleted. Run this in a terminal, and allow access in the browser:

```sh
bookvie-dropbox auth
```

If macOS asks whether a program may use the Keychain item `bookvie-dropbox`, choose **Always Allow**. The program it names is the Python of bookvie's install, not `bookvie-dropbox`, and macOS asks again after each reinstall.

#### `upload_incomplete`: the upload didn't finish, or didn't match the file

The Backup page shows "Dropbox backup: failed … · the last upload didn't finish or didn't match. No older backup in Dropbox was deleted, but that day's copy there may be damaged; run /bookvie-backup again."

`upload_backup` answers `upload_incomplete` when the upload broke off (a network error or a timeout), Dropbox refused it, or Dropbox's copy doesn't match the file in size or content hash. Nothing else in Dropbox was deleted: the older daily backups are deleted only after a checked upload. A copy that didn't match is found only after Dropbox has stored it, so it has already replaced that day's file. Run `/bookvie-backup` again.

To see what Dropbox holds, open `/Apps/bookvie/.backups` in Dropbox. The older daily backups are all still there. A mismatched upload may already have replaced today's file, `bookvie-backup-<YYYY-MM-DD>.zip`. Until the next upload replaces it, that file is listed and counted like the others, so when you restore, pick an older one rather than that day's. If the same run keeps failing, check your network and Dropbox's status page, then run `/bookvie-backup` again.

#### `dropbox_full`: Dropbox is full

The Backup page shows "Dropbox backup: failed … · Dropbox is full. Nothing in Dropbox was deleted; free some space there."

Dropbox refused the upload because your Dropbox has no space left. Nothing in Dropbox was deleted. Free some space in Dropbox, then run `/bookvie-backup` again.

#### `backup_write`: bookvie couldn't write the backup file

The Backup page shows "Dropbox backup: failed … · bookvie couldn't write the backup file. See docs/dropbox-backup.md → Troubleshooting."

bookvie's `export_backup` couldn't write today's backup into the backups folder, so nothing was uploaded. Check that the disk isn't full and that `~/bookvie-backups` can be written. A data folder such as `~/bookvie` has no backups folder at all (see What bookvie records). Then run `/bookvie-backup` again.

#### `other`: the last run stopped with an error

The Backup page shows "Dropbox backup: failed … · the last run stopped with an error. See docs/dropbox-backup.md → Troubleshooting."

Anything else: Dropbox's servers answered an error, the bookvie-dropbox tools weren't connected in Claude Code (see step 3 and "An MCP server is shown as failed" below), or listing the older backups failed after a checked upload. In that last case the upload itself worked and nothing was deleted: Dropbox may hold more than 3 copies for a while, nothing needs deleting by hand, and a later upload deletes the extras. The skill's answer and the `upload_backup` message say which. Fix that, then run `/bookvie-backup` again.

#### An MCP server is shown as failed

When `claude mcp list` shows `bookvie` or `bookvie-dropbox` as failed:

- **bookvie isn't running, or started after the session.** Start `bookvie`. If you started it after the Claude Code session started, run `/mcp` in Claude Code, pick `bookvie` and choose reconnect.
- **The command path moved.** Claude Code starts bookvie-dropbox from the absolute path you added. If `which bookvie-dropbox` now prints another path (after reinstalling `uv`, for example), remove the entry with `claude mcp remove --scope user bookvie-dropbox` and add it again with the new path.
- **`uv` not found.** `npm run install:local` installs bookvie with `uv`. Install `uv`, then reinstall bookvie and check the path again.

## How it works

You start each backup by hand: in Claude Code, in this repo, run `/bookvie-backup`. Nothing runs it on a schedule. The `bookvie-backup` skill uses only its four MCP tools and never `restore_backup`. Each run does these steps:

1. It checks bookvie with `get_app_info`. A `--dev` server never uploads: the run stops there, and nothing is uploaded or recorded.
2. It asks bookvie to export today's daily backup into `~/bookvie-backups`, with `export_backup`. That backup doesn't move "Last export".
3. When the library hasn't changed since the last upload, it skips the upload.
4. Otherwise bookvie-dropbox's `upload_backup` uploads the file to `/Apps/bookvie/.backups` in Dropbox and verifies that Dropbox's copy matches it. Only then does it delete the oldest daily backups, keeping 3. A failed or mismatched upload deletes no older backup; a mismatch may already have replaced that day's copy, which the next upload replaces again. If deleting the older backups doesn't finish, the upload still counts: the skill's line adds "Older copies remain: deleting them didn't finish, and a later upload deletes them.", Dropbox holds more than 3 copies for a while, and nothing needs deleting by hand.
5. It reports the run to bookvie with `record_backup_upload`: uploaded, skipped or failed with a cause. Then it says the outcome in one line.

The skill never retries a failed run and never restores. Run `/bookvie-backup` again to try again.

## What bookvie records

At the end of each backup run, the agent tells bookvie how it went with `record_backup_upload`: uploaded, skipped or failed. bookvie keeps that in `local-state.json` in the data folder, under `autoBackup`, beside "Last export". The Backup page shows the latest report as the "Dropbox backup: …" line under "Last export"; a state it can't read shows as "none yet". It belongs to this computer and is never part of an export or a restore. For an upload, bookvie checks the file itself: it must be a daily backup in the backups folder whose Dropbox content hash matches, and bookvie fingerprints the `library.json` inside it. The next run's `export_backup` compares the library with that fingerprint, so an unchanged library is skipped instead of uploaded again. A backup run's backup doesn't count as an export, so "Last export" on the Backup page doesn't move.

The backups folder follows the data folder: `~/bookvie-backups` for `~/bookvie-data`, `~/bookvie-backups-dev` for `~/bookvie-data-dev`, and `<data folder>-backups` for any other. Only `~/bookvie-data` writes into `~/bookvie-backups`: a data folder such as `~/bookvie`, whose `-backups` sibling would be one of those two folders, gets no backups folder at all, so it can't write backups or list any. To back up such a library, stop bookvie, rename its data folder to `~/bookvie-data`, and start bookvie without `--data-dir`.

## Restoring

bookvie gives agents three tools for this:

- `list_local_backups` lists the backups on this computer that a restore can use, newest first. Those are the daily backups and safety copies in the backups folder, and the backups downloaded from Dropbox into its `from-dropbox/` folder.
- `preview_restore` says what restoring a backup would lose, and changes nothing: the backup's time and counts, your library's counts now, the titles of the books added since, the number of card notes added since and the names of the sequences added since.
- `restore_backup` replaces the whole library with the backup, after both confirmations.

To restore a backup that is only in Dropbox, bookvie-dropbox gives agents two more tools. `list_backups` lists the daily backups in bookvie's Dropbox folder, newest first, with each one's time, size and Dropbox content hash. `download_backup` downloads one of them by name. Its `target` says where it goes: `bookvie` puts it in `~/bookvie-backups/from-dropbox/`, and `bookvie-dev` in `~/bookvie-backups-dev/from-dropbox/`. The file appears there only once its size and content hash match Dropbox's copy; a verified download replaces an earlier download of the same name, while a download that doesn't match or breaks off leaves nothing behind and the earlier one stays as it was. `list_local_backups` then lists it with the kind `from_dropbox`. Neither tool deletes, moves or restores anything.

A Dropbox backup can always be restored by hand, without an agent: download it from `~/Dropbox/Apps/bookvie/.backups/` (or from `/Apps/bookvie/.backups` on dropbox.com), then choose **Restore from file…** on the Backup page and pick the downloaded file. The Backup page's Restore checks the whole file before it replaces anything.

The backups folder is `~/bookvie-backups` for the real app and `~/bookvie-backups-dev` for a `--dev` server. bookvie's agent tools restore only from that folder and its `from-dropbox/`, never from a file anywhere else.

### Set up the first confirmation (once)

The first confirmation is Claude Code's own permission prompt. Add an `ask` rule for both servers' `restore_backup` to `~/.claude/settings.json`, merging it into any `permissions` you already have:

```json
{
  "permissions": {
    "ask": ["mcp__bookvie__restore_backup", "mcp__bookvie-dev__restore_backup"]
  }
}
```

To check it's active, start a new Claude Code session and run `/permissions`. Both names should be listed under Ask. Without the rule, Claude Code may run `restore_backup` without asking you, and only bookvie's own question is left.

### Restore with the `bookvie-restore` skill

The [`bookvie-restore`](../.claude/skills/bookvie-restore/SKILL.md) skill walks you through a restore in one conversation, from a backup on this computer or in Dropbox. Run it in the Claude Code terminal, which can show bookvie's question, with `/bookvie-restore` or by asking, for example "restore my library from Thursday morning's backup":

1. It makes sure bookvie is running, starting it if needed, as the other bookvie skills do.
2. It lists the backups with `list_local_backups` and bookvie-dropbox's `list_backups`, as one numbered list, newest first: "Backups you can restore:", then each backup's date and time, kind (daily backup or safety copy), where it is (this computer, Dropbox, or both) and size. A backup that is both on this computer and in Dropbox is one row, restored from this computer. It shows the 10 newest; say show all to see the rest. It suggests the newest and waits for you to pick one: it never picks itself. When Dropbox can't be reached, it lists this computer's backups and says why.
3. When you pick a backup that is only in Dropbox, it downloads it with `download_backup` into the backups folder's `from-dropbox/` (`~/bookvie-backups/from-dropbox/`, or `~/bookvie-backups-dev/from-dropbox/` on development). The file is kept only once it matches Dropbox's copy.
4. It shows the preview from `preview_restore`: the backup's counts and your library's now, the books, card notes and sequences added since, which you'd lose, and that everything else changed since then goes back too.
5. It asks you in the chat. Only a yes goes on, to `restore_backup`, and then the two prompts below follow: Claude Code's permission prompt, then bookvie's question.
6. It answers in one line: "Restored from the backup of 19 Nov, 09:02. Safety copy: ~/bookvie-backups/bookvie-pre-restore-2026-11-21T1004.zip", or why nothing was changed. It never retries a declined or refused restore by itself.

Asked to work on development, the skill uses the `bookvie-dev` tools and downloads with the `target` `bookvie-dev`, so it never touches the real library. Without the skill, or when Dropbox can't be reached from Claude Code, restore by hand, as the start of this section describes: download the backup from Dropbox first, then use **Restore from file…** on the Backup page.

### The two prompts

When the agent calls `restore_backup`, you see two prompts, in this order:

1. **Claude Code's permission prompt**, from the `ask` rule. It names the tool, `restore_backup`, and the backup's path. Decline it and nothing is called.
2. **bookvie's question**, one paragraph of plain text with Accept and Decline:

   > Replace all data with the backup from 19 Nov, 09:02? You'd lose 3 books added since (Designing Data-Intensive Applications, Thinking in Systems, Atomic Habits), 18 card notes, 1 sequence (SQL refresher), and every other change since then. A safety copy of your current library is saved first.

   When nothing was added since the backup, the middle sentence reads "Every change since then goes back, such as pages reached." bookvie works out the counts and names itself, from the exact file and your library as it is, so they're true even if the agent skipped its own preview.

Only Accept restores. Decline, closing the question, or waiting more than 5 minutes changes nothing. So does a library or backup file that changed after the question was asked, or a bookvie restarted in between. Ask the agent again to get a fresh question.

bookvie's question needs a client that can show it. The Claude Code terminal CLI can. VS Code, the desktop app and `claude -p` can't, and bookvie then refuses the restore and changes nothing.

### The safety copy, and undoing a restore

Before it replaces anything, bookvie saves your current library into the backups folder as `bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip`, named by the time of the restore, for example `~/bookvie-backups/bookvie-pre-restore-2026-11-21T1004.zip`. A second safety copy in the same minute gets `-2`, then `-3`, and so on. A safety copy never replaces a daily backup, and it doesn't count as an export, so "Last export" on the Backup page doesn't move.

The agent's answer names the safety copy. To undo the restore, ask the agent to restore that safety copy. `list_local_backups` lists it with the kind `safety`, and it goes through the same two prompts. Restoring it saves another safety copy first.

### Troubleshooting

Each refusal leaves your library as it was.

#### `restore_not_confirmed`: "Not restored. Nothing was changed."

You declined or closed bookvie's question, or it couldn't go on. The answer's `reason` says which:

- `declined` or `cancelled`: you said no or closed the question. Ask again if you meant to restore.
- `unsupported`: the client can't show bookvie's question. Run the restore in the Claude Code terminal, not VS Code or `claude -p`.
- `expired`: more than 5 minutes passed, or bookvie restarted, before you answered. Ask again.
- `changed`: the library or the backup file changed after the question was asked, or the answer didn't match it. Ask again, and bookvie asks about the backup as it is now.

#### A refused backup: `restore_invalid`, `restore_unsafe`, `restore_newer_version`

The same refusals as the Backup page's **Restore from file…**:

- `restore_invalid`: the file isn't a bookvie export, or it's damaged. Pick another backup.
- `restore_unsafe`: the file breaks one of bookvie's safety rules for archives, such as a file name pointing outside the library or a size over the limit. bookvie shows it as damaged. Pick another backup.
- `restore_newer_version`: the backup was made by a newer bookvie. Update bookvie, then restore again.

#### `safety_copy_failed`: "Couldn't save a safety copy, so nothing was restored."

bookvie couldn't write the safety copy into the backups folder, so it didn't restore. Check that the disk isn't full and that the backups folder can be written, then try again. No partial safety copy is left behind.

#### `couldnt_save`: bookvie couldn't read or save

bookvie couldn't read the backup file or your library, or couldn't save the restored library, so your library is as it was. Check that the disk isn't full and that the data folder and the backups folder can be read and written, then try again. If it failed while saving the restored library, the safety copy may already be in the backups folder. It's a copy of your library as it still is, and you can delete it or keep it.

#### A backup is missing from the list

`list_local_backups` lists only files that keep their original name. Daily backups (`bookvie-backup-<YYYY-MM-DD>.zip`) are listed from the backups folder and from its `from-dropbox/`. Safety copies (`bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip`, or with `-2`, `-3` and so on) are listed only directly in the backups folder. A file that is damaged, or isn't a bookvie export, isn't listed; bookvie logs why. Rename a renamed backup back, or move it into the right folder.

#### `restore_outside_backups`: "bookvie restores only from its backups folder. Nothing was changed."

The path isn't a backup in the backups folder or its `from-dropbox/`. A path elsewhere, one with `..`, a symlink, a folder, or a file whose name isn't a daily backup (`bookvie-backup-<YYYY-MM-DD>.zip`) or a safety copy (`bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip`) is refused before bookvie opens it. Move or copy the backup into the backups folder under its original name, or pick one from `list_local_backups`.

#### A download from Dropbox: `dropbox_signin`, the sign-in expired

`download_backup` couldn't sign in to Dropbox, so nothing was downloaded and nothing was restored. The skill says "Couldn't download the backup from Dropbox: Dropbox sign-in expired; run bookvie-dropbox auth in Terminal. Nothing was changed." Sign in again with `bookvie-dropbox auth` in Terminal (Setup, step 2), then reconnect `bookvie-dropbox` with `/mcp` in Claude Code and ask for the restore again. Any other download failure names its reason in the same line ("Couldn't download the backup from Dropbox: *reason*. Nothing was changed."); a backup in Dropbox can always be restored by hand from the Backup page.

#### A download from Dropbox: `download_incomplete`, the download didn't match

"The download didn't match the copy in Dropbox, so nothing was restored. Try again." The downloaded file's size or content hash didn't match Dropbox's copy, or the download broke off. bookvie-dropbox kept nothing of it, and an earlier download of the same backup in `from-dropbox/` stays as it was. Check your connection and ask for the restore again; the skill doesn't retry by itself.

## Uninstalling

To remove everything the setup added, do these steps. Removing the `bookvie` server is optional.

If this Mac had the old daily job installed (an earlier bookvie had a morning launchd job, since removed), unload it, then delete its plist, `~/Library/LaunchAgents/com.bookvie.autobackup.plist`, and its logs folder, `~/Library/Logs/bookvie/`:

```sh
launchctl bootout gui/$(id -u)/com.bookvie.autobackup
rm -f ~/Library/LaunchAgents/com.bookvie.autobackup.plist
rm -r ~/Library/Logs/bookvie/
```

When the job isn't loaded, or a file or folder is already gone, a command says so; that's fine, and nothing more needs cleaning up.

Remove bookvie-dropbox from Claude Code:

```sh
claude mcp remove --scope user bookvie-dropbox
```

Remove the `bookvie` server too only if you don't use bookvie's agent tools otherwise: the README's Agent tools and the other bookvie skills need it.

```sh
claude mcp remove --scope user bookvie
```

Delete the Dropbox sign-in from your Keychain, the item `bookvie-dropbox` (or delete it in Keychain Access):

```sh
security delete-generic-password -s bookvie-dropbox
```

Revoke bookvie's access in Dropbox: in Dropbox's settings, on the **Connected apps** tab, find `bookvie` and choose **Disconnect**. To remove the app itself, delete it in the [Dropbox App Console](https://www.dropbox.com/developers/apps). The backups in `/Apps/bookvie/.backups` stay in your Dropbox until you delete them.
