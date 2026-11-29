# Automatic Email Backups — One-Time Setup Guide

Forge Workout can automatically email a versioned JSON backup of your exercise target weights and reps to your Gmail inbox after every committed workout session.

### What You Do **Not** Need
- **No** Google Drive app on your phone
- **No** Gmail SMTP configuration
- **No** Google App Password
- **No** 2-Step Verification requirement
- **No** paid service or third-party cloud account
- **No** manual backup file handling after workouts

---

## One-Time Setup (5 Minutes in Any Browser)

### Step 1 — Create Your Personal Google Apps Script
1. Open [https://script.google.com](https://script.google.com) in a desktop or mobile browser while signed into your Google/Gmail account.
2. Click **New project** and name it `Forge Target Backup`.
3. Replace the contents of `Code.gs` with [`forge-workout/google-apps-script/Code.gs`](../google-apps-script/Code.gs), then click **Save** (`Ctrl+S`).

### Step 2 — Choose Your Shared Secret Token
1. In Google Apps Script, click the **Project Settings** gear icon on the left sidebar.
2. Scroll down to **Script Properties** and click **Add script property**:
   - **Property**: `FORGE_BACKUP_TOKEN`
   - **Value**: Create a random secret passphrase/token (at least 16–32 random characters, e.g. `f0rg3-9xK4mP2vQ8nL7zW1rT6yB3cH`).
3. *(Recommended)* Click **Add script property** a second time to lock the recipient inbox on the server side:
   - **Property**: `ALLOWED_RECIPIENT`
   - **Value**: Your Gmail address (e.g. `yourname@gmail.com`).
4. Click **Save script properties**.

### Step 3 — Deploy & Authorize Once
1. Click **Deploy** (top right) → **New deployment**.
2. Click the gear icon next to **Select type** → choose **Web app**.
3. Set:
   - **Description**: `Forge Target Backup v1`
   - **Execute as**: **Me** (`yourname@gmail.com`)
   - **Who has access**: **Anyone** *(required so the Forge APK can POST over HTTPS without browser cookies; unauthenticated requests are rejected by your `FORGE_BACKUP_TOKEN`)*
4. Click **Deploy**, then click **Authorize access**:
   - Choose your Google account.
   - If Google shows *"Google hasn't verified this app"* (normal for personal scripts you wrote yourself), click **Advanced** → **Go to Forge Target Backup (unsafe)** → **Allow**.
5. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

### Step 4 — Connect Forge Workout
1. On your phone, open **Forge Workout → Settings → Email Target Backups**.
2. Enter:
   - **Recipient Gmail address**: your Gmail address
   - **Apps Script Web App URL**: the `https://script.google.com/macros/s/.../exec` URL
   - **Shared secret token**: the exact `FORGE_BACKUP_TOKEN` you set in Step 2
3. Turn on **Auto-email after every committed workout** and tap **Save email settings**.
4. Tap **Test email** and check your Gmail inbox to confirm delivery.

---

## How Automatic Delivery & Offline Queueing Work
- **Automatic & Non-Blocking**: Every time you tap **COMMIT** at the end of a workout, your workout is saved locally first, and a dated `forge-targets-YYYY-MM-DD_HH-mm-ss.json` backup is queued in the background. Email errors never block or fail your workout commit.
- **Offline Queue & Reboot Survival**: If you train in an underground gym or airplane mode, Forge stores the pending backup in private SQLite storage on Android (`email_backup_queue`) and schedules an Android `JobScheduler` network job persisted across app restarts and device reboots. As soon as connectivity returns, Forge automatically delivers your queued backup.
- **Session Deduplication**: Each committed workout carries a unique session key (`session:<id>`), so retries or app restarts never send duplicate emails for the same session.

## Restoring Targets from an Emailed Backup
1. Open the backup email in Gmail and download the attached `forge-targets-*.json` file.
2. Open **Forge Workout → Settings → Email Target Backups → Restore target backup**.
3. Select the downloaded JSON file, review the summary, and confirm:
   - Forge validates the file format, schema version, and every exercise target before making any change.
   - Forge creates a **Previous workspace** safety snapshot automatically before applying the targets.
   - Only exercise targets (`weight`, `reps`, and exact `manual` vs `automatic` mode) are restored by exercise ID — your workout history, body-weight log, and unrelated app settings are **never** overwritten.
   - Removed or unknown exercise IDs in an older/custom backup are safely skipped and reported.

---

## Security & Limitations of a Device-Stored Token
- **HTTPS-Only Transport**: Forge refuses non-`https://` URLs both in configuration and across HTTP redirects, transmitting your token and backup payload exclusively inside TLS-encrypted HTTPS request bodies.
- **Isolated Local Storage**: On Android, email backup credentials are stored in a dedicated table inside the app's private SQLite database (`forge.sqlite`), inaccessible to other standard apps on non-rooted Android devices. They are **never** included when exporting workspace JSON or target backup JSON files, and are **never** written to console or logcat logs.
- **Residual Device-Token Limitations**:
  - Because the shared token is stored locally on your device so background jobs can send backups without interactive sign-in, someone with root access, unlocked physical forensic access, or malware with system privileges on a compromised phone could extract the token from app-private storage.
  - **Mitigation**: Setting `ALLOWED_RECIPIENT` in Google Apps Script's Script Properties ensures that even if the Web App URL and shared token were ever exposed, the script can **only** send emails to your own Gmail inbox and cannot be abused as an open email relay.
  - **Revocation**: You can rotate or delete `FORGE_BACKUP_TOKEN` in Google Apps Script Project Settings at any time to immediately revoke an old device's access.
