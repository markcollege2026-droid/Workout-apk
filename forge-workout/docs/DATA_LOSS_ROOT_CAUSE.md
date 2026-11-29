# Data-Loss Investigation & Root-Cause Report

## Incident Summary
After an app update, a user's saved workspace failed to load ("saved workspace JSON was unreadable"). The app initialized a fresh workspace with 40 default exercise targets, and when the user later inspected **Previous workspace** recovery, that recovery slot also contained 40 default targets rather than the user's manual target overrides.

## Root Causes Identified

### 1. Why 40 Default Targets Appeared (`www/storage.js`, `www/seed.js`)
- `ForgeSeed.createState()` seeds 40 built-in exercises with default unconfigured targets (`weight: null` for weighted/timed exercises, `weight: 0` for bodyweight exercises, `reps: e.min`, no `manual` flag).
- On **any** boot-time load, migration, or validation error, `storage.js` caught the exception, recorded `store.error = e.message`, discarded the raw payload, and fell back to `store.state = ForgeSeed.createState()` in memory without locking `store.save()`.

### 2. Why Both Current (`id = 1`) and Previous (`id = 2`) Workspaces Were Overwritten (`www/storage.js`, `www/app.js`, `MainActivity.java`)
- Neither `ForgeStore.save()` nor `MainActivity.Bridge.saveState()` enforced a write-lock when `store.error` was set on boot.
- Multiple ordinary UI and lifecycle paths automatically invoked `A.save()` even when the user never started a workout:
  - Navigating tabs (`'nav'` action -> `A.save()`), e.g. tapping **Settings** to reach **Previous workspace** or **Import JSON**.
  - Opening Android's file picker (`Restore a backup`) or switching apps -> `MainActivity` pauses -> `document` fires `visibilitychange` (`hidden`) -> `A.save()`.
  - Toggling any setting or block chip -> `A.save()`.
- Because `WorkspaceDatabase.save(json)` unconditionally executed:
  1. `INSERT OR REPLACE INTO workspace(id,state,modified) SELECT 2,state,modified FROM workspace WHERE id=1`
  2. `INSERT OR REPLACE INTO workspace(id=1, state=json)`
  the **first** incidental `A.save()` overwrote SQLite row `1` with the 40-default seeded workspace (pushing the unreadable row `1` into row `2` and destroying any valid previous workspace in row `2`), and the **second** incidental `A.save()` rotated that 40-default row `1` into row `2` — leaving **both** SQLite rows containing the 40 default targets.
- Even during normal operation without a load error, `store.save()` previously rotated row `1` into row `2` even when the workspace state had not changed (only `updatedAt` changed), so reopening the app (`app.js` boot `A.save()`) and tapping **Settings** (`'nav'` -> `A.save()`) rotated `CURRENT` into `PREVIOUS` twice before the user could inspect **Previous workspace**.

### 3. Boot-Failure Triggers on Recoverable User Workspaces (`www/engine.js`, `MainActivity.java`)
- **Schema version mismatch across updates**: `validate()` hard-rejected any version other than `1` or `2` (such as opening a `v2` workspace on a `v1` build or any newer schema version).
- **Android SQLite `CursorWindow` 2 MB limit**: `WorkspaceDatabase.load()` read `SELECT state FROM workspace WHERE id=1` in a single `Cursor.getString(0)` call. Workspaces with large history exceeding Android's ~2 MB `CursorWindow` limit threw `SQLiteBlobTooBigException`, which `Bridge.loadState()` turned into `'{"storageError":true}'`, failing `validate()` with `"unsupported version"`.
- **Migration & strict field coupling**:
  - `migrate()` mutated input objects in place without cloning first, did not synchronize `q.accepted = (q.decision === 'accepted')` if both existed out of sync, and copied empty string `sessionId: ""` into `sourceSessionId` (which then failed `validate()`'s `/^[a-zA-Z0-9_-]{1,100}$/` check).
  - Omitted optional fields (`undefined` optional preferences, `pairOverrides`, `suggestions`, `bodyweights`, exercise `note`/`rest`/`substitutes`) or a single stale individual record (e.g. a pairing override referencing a removed custom exercise) caused `validate()` to reject the entire workspace instead of isolating the issue.

### 4. Recovery & Persistence Verification Flaws (`www/modals.js`, `www/app.js`, `MainActivity.java`)
- `A.openRecovery()` in `modals.js` validated `info.text` with `E.validate(parsed)` **without** calling `E.migrate(parsed)`, falsely rejecting valid `v1` previous workspaces as `"That recovery copy is not usable"`.
- `'restore-confirm'` in `app.js` mutated `A.Store.state = imported` and displayed `"Workspace restored"` even if `A.save()` caught and swallowed a storage failure.
- Restoring **Previous workspace** while row `1` was unreadable would have copied unreadable row `1` into row `2` unless archived into a separate quarantine store.
- `WorkspaceDatabase` did not check `-1L` error returns from `insertWithOnConflict` or verify read-back persistence before committing.

## Safeguards Implemented
1. **Hard Write-Lock on Load Failure (JS + Native SQLite Bridge)**: When workspace loading fails for any reason, `Store.locked = true` and `Native.setWriteLock(true)` block all automatic/incidental saves while keeping the untouched raw payload in storage and exposing a persistent read-only recovery banner + modal.
2. **No-Op Save Deduplication**: `ForgeStore.save()` fingerprints workspace state (excluding `updatedAt`) so incidental saves on boot, tab navigation, or `visibilitychange` never rotate duplicate state over `PREVIOUS` / SQLite row `2`.
3. **Chunked SQLite Reads & Quarantine Archive (`ForgeDatabase.java`)**: Reads `state` in 256 KB `SUBSTR` chunks (eliminating Android's 2 MB `CursorWindow` ceiling) and archives unreadable states into a dedicated `workspace_quarantine` table (up to 10 snapshots) so row `2` is never polluted by unreadable data.
4. **Clone-First Versioned Migrations & Non-Destructive Defaults (`www/engine.js`)**: `E.migrate()` clones before mutating, fills `=== undefined` optional fields without overwriting user values or dropping unknown fields, runs explicit `MIGRATIONS` steps, and validates before committing in place.
5. **Diagnostic Classification & User-Confirmed Record Salvage (`www/engine.js`, `www/modals.js`)**: `E.inspectWorkspace()` distinguishes `valid`, `migrated`, `corrupt-json`, `storage-read-error`, `unsupported-version`, `invalid-document`, and `invalid-records`, and `E.salvageWorkspace()` lets the user preview and recover intact manual targets/sessions after archiving the raw original.
6. **Atomic, Read-Back Verified Restoration**: Both `restorePrevious` and `replaceState` validate, persist inside a transaction, and read-back verify before updating in-memory state or reporting success.
