#!/usr/bin/env bash
# Builds a throwaway instrumentation APK and verifies the in-place update on an emulator.
set -euo pipefail
cd "$(dirname "$0")/.."
BASELINE="${1:?path to the exact installed baseline APK}"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
: "${SDK:?Android SDK environment is missing}"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK"/{classes,dex,assets}
node -e 'process.stdout.write(JSON.stringify(require("./www/seed").createState()))' > "$WORK/assets/valid.json"
"$BT/aapt2" link --manifest android/recovery/test/AndroidManifest.xml -I "$PLATFORM" \
  --min-sdk-version 26 --target-sdk-version 35 -A "$WORK/assets" -o "$WORK/unsigned.apk"
"${JAVA_HOME:+$JAVA_HOME/bin/}javac" -encoding UTF-8 -source 8 -target 8 -classpath "$PLATFORM:build/apk/classes" \
  -d "$WORK/classes" android/recovery/test/app/forge/workout/RecoveryTest.java
"$BT/d8" --lib "$PLATFORM" --classpath build/apk/classes --min-api 26 --output "$WORK/dex" \
  "$WORK/classes/app/forge/workout/RecoveryTest.class"
(cd "$WORK/dex" && "${JAVA_HOME:+$JAVA_HOME/bin/}jar" uf "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
"$BT/apksigner" sign --ks signing/forge-debug.keystore --ks-pass pass:android --key-pass pass:android \
  --out "$WORK/test.apk" "$WORK/aligned.apk"
adb install "$BASELINE"
adb install -r release/Forge-Workout-Recovery.apk
adb install "$WORK/test.apk"
adb shell am instrument -w app.forge.workout.recoverytest/app.forge.workout.RecoveryTest | tee "$WORK/instrumentation.log"
grep -Fq FORGE_RECOVERY_PASS "$WORK/instrumentation.log"
! grep -Fq FORGE_RECOVERY_FAIL "$WORK/instrumentation.log"
