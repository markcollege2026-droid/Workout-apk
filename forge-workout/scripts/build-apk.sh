#!/usr/bin/env bash
# SDK-only APK build: no Gradle, npm, cloud service, or app dependency downloads.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
if [[ -z "$SDK" ]]; then
  for candidate in "$HOME/Android/Sdk" "$HOME/Library/Android/sdk"; do
    [[ ! -d "$candidate" ]] || SDK="$candidate"
  done
fi
[[ -n "$SDK" ]] || { echo "Set ANDROID_SDK_ROOT to your Android SDK folder." >&2; exit 1; }
JAVAC="${JAVA_HOME:+$JAVA_HOME/bin/}javac"
JAR="${JAVA_HOME:+$JAVA_HOME/bin/}jar"
KEYTOOL="${JAVA_HOME:+$JAVA_HOME/bin/}keytool"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
[[ -f "$PLATFORM" && -x "$BT/aapt2" ]] || { echo 'Install SDK packages: sdkmanager "platforms;android-35" "build-tools;35.0.0" "platform-tools"' >&2; exit 1; }
DEBUG_BUILD=0
RECOVERY_BUILD=0
for arg in "$@"; do
  case "$arg" in
    --debug) DEBUG_BUILD=1 ;;
    --release) DEBUG_BUILD=0 ;;
    --recovery) RECOVERY_BUILD=1 ;;
    *) echo "Unknown option: $arg (use --debug, --release or --recovery)" >&2; exit 1 ;;
  esac
done
WORK="$ROOT/build/apk"
rm -rf "$WORK"
mkdir -p "$WORK"/{gen,classes,dex,assets/www} "$ROOT/release" "$ROOT/signing"
# The personal-release manifest is never debuggable. A development build gets a
# build-only copy with android:debuggable="true"; the source manifest is not modified.
MANIFEST="$ROOT/android/app/src/main/AndroidManifest.xml"
SOURCES="$ROOT/android/app/src/main/java"
VERSION_NAME=1.0
APK="$ROOT/release/Forge-Workout.apk"
KEY="$ROOT/signing/forge-debug.keystore"
if [[ "$RECOVERY_BUILD" == "1" ]]; then
  [[ "$DEBUG_BUILD" == "0" && -s "$KEY" ]] || { echo 'Recovery requires the existing Forge signing key and a non-debuggable build.' >&2; exit 1; }
  MANIFEST="$ROOT/android/recovery/AndroidManifest.xml"
  SOURCES="$ROOT/android/recovery/src"
  VERSION_NAME=1.0-recovery
  APK="$ROOT/release/Forge-Workout-Recovery.apk"
  mkdir -p "$WORK/assets/recovery"
  cp "$ROOT/android/recovery/assets/"* "$ROOT/www/engine.js" "$WORK/assets/recovery/"
else
  cp -R "$ROOT/www/." "$WORK/assets/www/"
fi
if [[ "$DEBUG_BUILD" == "1" ]]; then
  MANIFEST="$WORK/AndroidManifest.debug.xml"
  python3 - "$ROOT/android/app/src/main/AndroidManifest.xml" "$MANIFEST" <<'INJECT'
import sys
source, target = sys.argv[1], sys.argv[2]
xml = open(source, encoding='utf-8').read()
if 'android:debuggable=' in xml:
    raise SystemExit('The source manifest must not set android:debuggable.')
xml = xml.replace('<application ', '<application android:debuggable="true" ', 1)
open(target, 'w', encoding='utf-8').write(xml)
INJECT
  echo 'Development build: android:debuggable="true" (WebView debugging enabled).'
else
  echo 'Personal-release build: non-debuggable, WebView debugging disabled.'
fi
"$BT/aapt2" compile --dir "$ROOT/android/app/src/main/res" -o "$WORK/resources.zip"
"$BT/aapt2" link -o "$WORK/linked.apk" -I "$PLATFORM" --manifest "$MANIFEST" --java "$WORK/gen" -A "$WORK/assets" --min-sdk-version 26 --target-sdk-version 35 --version-code 1 --version-name "$VERSION_NAME" "$WORK/resources.zip"
find "$SOURCES" "$WORK/gen" -name '*.java' -print0 | while IFS= read -r -d '' source; do printf '"%s"\n' "$source"; done > "$WORK/sources.txt"
"$JAVAC" -encoding UTF-8 -source 8 -target 8 -classpath "$PLATFORM" -d "$WORK/classes" "@$WORK/sources.txt"
mapfile_compat=()
while IFS= read -r -d '' file; do mapfile_compat+=("$file"); done < <(find "$WORK/classes" -name '*.class' -print0)
"$BT/d8" --lib "$PLATFORM" --min-api 26 --output "$WORK/dex" "${mapfile_compat[@]}"
cp "$WORK/linked.apk" "$WORK/unsigned.apk"
(cd "$WORK/dex" && "$JAR" uf "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
if [[ ! -f "$KEY" ]]; then
  "$KEYTOOL" -genkeypair -noprompt -keystore "$KEY" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Android Debug,O=Forge Personal,C=US'
fi
"$BT/apksigner" sign --ks "$KEY" --ks-pass pass:android --key-pass pass:android --out "$APK" "$WORK/aligned.apk"
"$BT/apksigner" verify --verbose "$APK"
printf '\nBuilt: %s\n' "$APK"
if [[ "$RECOVERY_BUILD" == "0" ]]; then
  printf 'Install: %s/platform-tools/adb install -r "%s"\n' "$SDK" "$APK"
fi
