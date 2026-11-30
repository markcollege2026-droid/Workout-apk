# Target-only backup format

Use **Settings → Export targets only** to save a JSON file, or opt into Android email backup. Use **Restore JSON** to preview a target file. This is not a full-workspace backup: it contains no workout or bodyweight history, exercise names, active session, settings, recommendations, decisions, credentials, or email event identifiers.

```json
{"format":"forge-targets","version":2,"createdAt":1795910400000,"workspaceVersion":2,"targets":[{"exerciseId":"bench-press","mode":"manual","weight":72.625,"reps":10,"unit":"reps"},{"exerciseId":"plank","mode":"default","weight":0,"reps":30,"unit":"seconds"}]}
```

The format version is independent of workspace and Android database versions. `createdAt` and optional `overriddenAt` are finite UTC epoch milliseconds from 0 to 100,000,000,000,000 inclusive. `workspaceVersion` is optional, a positive integer up to 1,000,000, and informational. A file is at most **240,000 UTF-8 bytes**, with at most 1,000 unique targets. IDs are 1–80 ASCII letters, digits, hyphens, or underscores; `__proto__`, `constructor`, and `prototype` are forbidden. Duplicate serialized JSON fields and duplicate exercise IDs are rejected. `weight` is a finite number between 0 and 1,000 kg inclusive (fractional values are preserved) or the `null` not-configured sentinel. `reps` is an integer between 1 and 3,600 inclusive; `unit` (`reps` or `seconds`) is the only extra exercise metadata needed to detect incompatible types. These are absolute limits, not today's load or exercise range.

| Mode | Provenance / null policy |
|---|---|
| `manual` | Deliberate typed/manual configuration, including typed starting values. Numeric load. |
| `initial` | Conservative suggestion autofilled and confirmed at first use, not a manual edit or accepted progression. Numeric load, no override timestamp. Keeps the app’s existing manual-target behavior. |
| `accepted` | An explicitly accepted progression target, or legacy stored values exactly corroborated by an accepted `targetSnapshot`. Numeric load. |
| `default` | Explicit seed/custom-exercise default, or an unmarked legacy `null` load with the seed minimum. Conveys the actual raw value (including bodyweight zero). |
| `incomplete-manual` | Legacy manual record with `null` load and valid raw reps. Does not invent a load. |
| `legacy-manual` | Historical `manual:true` and numeric load, but old versions did not distinguish typed from suggested starts. Keeps manual behavior without claiming provenance. |
| `ambiguous` | Remaining legacy or changed automatic targets whose acceptance is not established. `null` and zero remain distinct. In particular, legacy bodyweight 0 × minimum without evidence is ambiguous. |

If an equipment or range change adjusts a nondefault automatic target, the new values are not represented as an accepted recommendation. The codec reads the raw stored target, not the rounded value displayed in an exercise card.

Restore matches stable IDs; unknown IDs and v2 reps/seconds mismatches are skipped and listed. Omission never resets a target. A backed-up default is informational for a configured destination unless you explicitly select the default-reset checkbox. Preview reports matches, changes, skips, ambiguous or incomplete records, and possible default resets. Finish your active workout first: applying targets while it is running could disagree with the in-flight plan or reviewed log. A locked workspace must be recovered first. The restore changes only target fields, without rewriting history, settings, decisions, or suggestions. Android verifies both original rows and the candidate in one transaction; see [Workspace integrity](WORKSPACE-INTEGRITY.md) for archive access and browser limits.

Earlier A `forge-targets` v1 files import as manual-only. They have no unit field; Forge cannot detect historical unit mismatches for these files. All new exports are v2. Branch B’s separate experimental format is not supported: B was never installed, and no existing user-facing compatibility need was identified.
