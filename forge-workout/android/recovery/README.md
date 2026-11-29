# Forge recovery-only APK

This update is only for the signed APK from [run 45869935022](https://github.com/markcollege2026-droid/Workout-apk/actions/runs/45869935022), artifact `15141707948`, commit `59e74abfce29a039de2af4368d8daacbd9914711`. CI compares the actual signed APKs, then installs them in order on an emulator. Both have code `1`; equal-code replacement is intentional and lets Android replace this temporary build with the original signed build after recovery. Do not switch back or reopen normal Forge until you have checked and saved the ZIP. Do not uninstall or clear app data. Normal build commands and normal storage code are unchanged. A local recovery build requires the existing key; only the verified CI artifact is intended for installation.

## Export on a phone

1. Open the verified Actions artifact in GitHub, sign in if asked, and extract its ZIP in Android Files. Open `Forge-Workout-Recovery.apk` and accept **Update** for the existing app. If Android rejects the update or asks you to uninstall, stop.
2. Open **Forge Recovery**, tap **Export recovery ZIP**, and choose **Downloads** or another private location in Android’s file picker. Wait for the saved message.
3. Keep the complete ZIP in a private location. Open `recovery-report.json` to see what was found. Do not import or modify either row during extraction. If the ZIP cannot be opened, retry with enough free space and a local destination.

## What the export captures

- `current-workspace.json` and `previous-workspace.json`: bytes of rows 1 and 2, regardless of parse/validation status. An absent row is reported rather than replaced. The report includes timestamps, schema and JSON diagnostics. The pure Forge validator runs against each exported copy; absent WebView, non-UTF-8 input and payloads over 8 MiB may prevent validation, not extraction.
- `snapshot/forge.sqlite`: a standalone SQLite database formed by replaying/checkpointing on a **private copy**, with `quick_check` reported. It includes all tables and the committed data SQLite can recognize, not unfinished transactions. If the copy cannot be opened or checkpointed, the report explains the failure and the raw files remain available for offline analysis.
- `raw/forge.sqlite*`: the exact quiesced file set, including any WAL, SHM and rollback journal found. Keep these together and only open copies. The SHM is kept for evidence; SQLite rebuilds its transient index from the copied WAL for the snapshot.

The recovery variant has only one native launcher and no normal application assets/components that can open or create the original database. Android stops the old package process when replacing it. That makes the file set quiescent before capture; the exporter also checks original file existence, type, size and modification timestamps across the copy and stops if they change. The original database is never opened by SQLite in recovery. Only the private scratch directory and selected SAF destination are written. SQLite recovery and JSON validation are not done on any original or pre-existing backup.

A normal launch on the original APK can save (and rotate row 1 into row 2) even without a workout edit. “Restore previous” also replaces row 1 and copies the displaced current into row 2 in one transaction. This archive is evidence of what remains now, not a guarantee that either row contains a particular workout.
