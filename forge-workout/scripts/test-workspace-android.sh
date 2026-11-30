#!/usr/bin/env bash
# Run only on an emulator. The fixture uses a distinct database name.
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
: "${SDK:?Android SDK environment is missing}"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK"/{classes,dex}
"$BT/aapt2" link --manifest android/integrity-test/AndroidManifest.xml -I "$PLATFORM" \
  --min-sdk-version 26 --target-sdk-version 35 -o "$WORK/unsigned.apk"
"${JAVA_HOME:+$JAVA_HOME/bin/}javac" -encoding UTF-8 -source 8 -target 8 -classpath "$PLATFORM:build/apk/classes" \
  -d "$WORK/classes" android/integrity-test/app/forge/workout/WorkspaceIntegrityTest.java
"$BT/d8" --lib "$PLATFORM" --classpath build/apk/classes --min-api 26 --output "$WORK/dex" \
  "$WORK/classes/app/forge/workout/WorkspaceIntegrityTest.class"
(cd "$WORK/dex" && "${JAVA_HOME:+$JAVA_HOME/bin/}jar" uf "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
"$BT/apksigner" sign --ks signing/forge-debug.keystore --ks-pass pass:android --key-pass pass:android \
  --out "$WORK/test.apk" "$WORK/aligned.apk"
adb install release/Forge-Workout.apk
adb install "$WORK/test.apk"
adb shell am instrument -w app.forge.workout.integritytest/app.forge.workout.WorkspaceIntegrityTest | tee "$WORK/test.log"
if ! grep -Fq FORGE_INTEGRITY_PASS "$WORK/test.log" || grep -Fq FORGE_INTEGRITY_FAIL "$WORK/test.log"; then
  # Keep the synthetic fixture error visible when Actions log download is unavailable.
  detail=$(grep -m1 -E 'FORGE_INTEGRITY_FAIL|INSTRUMENTATION_FAILED|shortMsg=' "$WORK/test.log" || true)
  echo "::error::Android SQLite fixture failed ${detail//%/%25}"
  exit 1
fi
