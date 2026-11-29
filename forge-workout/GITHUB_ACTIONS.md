# Build Forge on GitHub Actions

The repository-root workflow `.github/workflows/forge-build-apk.yml` compiles this app on pushes. It installs Java 17, Node 22, Android SDK 35/build tools 35.0.0, runs 101 Node tests (engine, manual-override, work-timer and app-layer suites) and the 31-check headless browser UI smoke suite, fails when the checked-in `www/forge.js` bundle drifted from the readable sources, builds/signs a fresh APK, verifies its signature, package name, min/target SDK, absence of INTERNET and absence of `android:debuggable`, checks that the packaged `assets/www/forge.js` matches the repository bundle, and uploads the **Forge-Workout-APK** artifact. Pushing a `v*` tag runs the same pipeline and additionally publishes a GitHub Release with **Forge-Workout.apk**, **SHA256SUMS.txt**, and **build-details.txt** attached.

The personal signing key is held only in the repository Actions secret **FORGE_WORKOUT_KEYSTORE_B64**. It is not committed in this public repository. The secret is the base64 encoding of the original debug keystore; it preserves update compatibility with the previously delivered APK. This is personal-use debug signing, not a production/store-release setup.

Download the artifact from the successful Actions run, extract its ZIP, and sideload **Forge-Workout.apk** on Android 8.0+. Do not uninstall just to update. Your workout data stays on the phone by default. The APK uses network access only for the opt-in Apps Script email backup job.

The pipeline runs the browser UI smoke suite headlessly on the runner; it does not run physical Android tests. Follow the phone screen-off alert check in README before gym use.
