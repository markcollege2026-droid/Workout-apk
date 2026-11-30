#!/usr/bin/env bash
# Run only on an emulator. The fixture uses a distinct database name.
set -Eeuo pipefail
trap 'status=$?; echo "::error::Android fixture script stopped at line $LINENO (exit $status)."; exit "$status"' ERR
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
: "${SDK:?Android SDK environment is missing}"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
if [[ $(adb get-serialno) != emulator-* ]]; then
  echo 'Refusing to run synthetic upgrade fixtures on a non-emulator device.' >&2
  exit 1
fi
REPO_ROOT=$(git rev-parse --show-toplevel)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK"/{classes,dex,assets}
node - "$WORK/assets" <<'NODE'
const fs=require('node:fs'), assert=require('node:assert/strict');
const {createState}=require('./www/seed');
const E=require('./www/engine');
for(const [file,rest,note] of [['current',117,'Current · 🏋'],['previous',98,'Previous · é']]){
  const workspace=createState();
  workspace.version=1;workspace.settings.rest=rest;workspace.exercises[0].note=note;
  assert.equal(E.validate(workspace),true);
  fs.writeFileSync(`${process.argv[2]}/base-${file}.json`,JSON.stringify(workspace,null,1)+'\n');
}
NODE
"$BT/aapt2" link --manifest android/integrity-test/AndroidManifest.xml -I "$PLATFORM" \
  --min-sdk-version 26 --target-sdk-version 35 -A "$WORK/assets" -o "$WORK/unsigned.apk"
"${JAVA_HOME:+$JAVA_HOME/bin/}javac" -encoding UTF-8 -source 8 -target 8 -classpath "$PLATFORM:build/apk/classes" \
  -d "$WORK/classes" android/integrity-test/app/forge/workout/*.java
fixture_classes=()
while IFS= read -r -d '' file; do fixture_classes+=("$file"); done < <(find "$WORK/classes" -name '*.class' -print0)
"$BT/d8" --lib "$PLATFORM" --classpath build/apk/classes --min-api 26 --output "$WORK/dex" \
  "${fixture_classes[@]}"
(cd "$WORK/dex" && "${JAVA_HOME:+$JAVA_HOME/bin/}jar" uf "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
"$BT/apksigner" sign --ks signing/forge-debug.keystore --ks-pass pass:android --key-pass pass:android \
  --out "$WORK/test.apk" "$WORK/aligned.apk"
# Build the two pinned, actually supported APK predecessors with this run's
# signer. Install upgrades on the same emulator package (no uninstall/clear).
BASE_SHA=59e74abfce29a039de2af4368d8daacbd9914711
A_SHA=173d291e8ecabc538cde5c4fd6c4d80e38448f21
if ! git cat-file -e "$BASE_SHA^{commit}" || ! git cat-file -e "$A_SHA^{commit}"; then
  git fetch --no-tags origin "$BASE_SHA" "$A_SHA"
fi
for sha in "$BASE_SHA" "$A_SHA"; do
  mkdir -p "$WORK/$sha/forge-workout/signing"
  git -C "$REPO_ROOT" archive "$sha" forge-workout | tar -x -C "$WORK/$sha"
  cp signing/forge-debug.keystore "$WORK/$sha/forge-workout/signing/forge-debug.keystore"
  bash "$WORK/$sha/forge-workout/scripts/build-apk.sh" --release
  "$BT/apksigner" verify --print-certs "$WORK/$sha/forge-workout/release/Forge-Workout.apk" | grep -F 'certificate SHA-256 digest' > "$WORK/$sha/signer"
done
"$BT/apksigner" verify --print-certs release/Forge-Workout.apk | grep -F 'certificate SHA-256 digest' > "$WORK/current-signer"
cmp "$WORK/$BASE_SHA/signer" "$WORK/current-signer"
cmp "$WORK/$A_SHA/signer" "$WORK/current-signer"
upgrade_stage() {
  local stage=$1
  adb shell am instrument -w -e stage "$stage" app.forge.workout.integritytest/app.forge.workout.UpgradeFixtureTest | tee "$WORK/upgrade.log"
  if ! grep -Fq "FORGE_UPGRADE_PASS: $stage" "$WORK/upgrade.log"; then
    local detail
    detail=$(grep -m1 -E 'FORGE_UPGRADE_FAIL|INSTRUMENTATION_FAILED|shortMsg=' "$WORK/upgrade.log" || true)
    echo "::error::Signed upgrade stage $stage failed ${detail//%/%25}"
    return 1
  fi
}
adb install "$WORK/$BASE_SHA/forge-workout/release/Forge-Workout.apk"
adb install "$WORK/test.apk"
upgrade_stage prepare-base
adb install -r "$WORK/$A_SHA/forge-workout/release/Forge-Workout.apk"
upgrade_stage prepare-a
adb install -r release/Forge-Workout.apk
upgrade_stage verify-a-to-current
adb shell am instrument -w app.forge.workout.integritytest/app.forge.workout.WorkspaceIntegrityTest | tee "$WORK/test.log"
if ! grep -Fq FORGE_INTEGRITY_PASS "$WORK/test.log" || grep -Fq FORGE_INTEGRITY_FAIL "$WORK/test.log"; then
  # Keep the synthetic fixture error visible when Actions log download is unavailable.
  detail=$(grep -m1 -E 'FORGE_INTEGRITY_FAIL|INSTRUMENTATION_FAILED|shortMsg=' "$WORK/test.log" || true)
  echo "::error::Android SQLite fixture failed ${detail//%/%25}"
  exit 1
fi
echo "::notice::$(grep -m1 FORGE_INTEGRITY_PASS "$WORK/test.log" | tr -d '\r')"

for point in before after; do
  adb shell am instrument -w -e stage "kill-$point" app.forge.workout.integritytest/app.forge.workout.WorkspaceIntegrityTest > "$WORK/kill.log" || true
  # The intentionally killed invocation cannot report success; the fresh process
  # verifies the reached-phase marker and both database records instead.
  adb shell am instrument -w -e stage "verify-$point" app.forge.workout.integritytest/app.forge.workout.WorkspaceIntegrityTest | tee "$WORK/test.log"
  if ! grep -Fq FORGE_INTEGRITY_PASS "$WORK/test.log"; then
    detail=$(grep -m1 -E 'FORGE_INTEGRITY_FAIL|INSTRUMENTATION_FAILED|shortMsg=' "$WORK/test.log" || true)
    echo "::error::Process death fixture failed $point ${detail//%/%25}"
    exit 1
  fi
done
