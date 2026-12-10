# SPM · Success Per Minute

A bilingual Romanian and English training companion based on five Romanian workout, food and recovery posters. The website and the Android app use the same local-first interface. The device language sets the first visit, with English as the fallback. The RO / EN selector remembers the user's choice.

## Run the website

From the repository root, run `python3 -m http.server 3000 --directory web` and visit port 3000. No application dependencies, credentials or backend are required. The installable web app and its offline cache require HTTPS or localhost. Serve the whole `web/` directory on the same origin. On a new deployment, change the cache version in `web/sw.js` when shell assets change.

Run `python3 scripts/package_web.py` to produce `dist/SPM-website.zip` for static hosting and `dist/SPM.html` for an offline browser demo. Keep the portable file in a consistent location to retain its local journal. The public website is [SPM on GitHub Pages](https://roberttraiangeorgescu-web.github.io/SPM/). GitHub Pages serves the root of the `gh-pages` branch. After testing and pushing the source commit to `main`, run `./scripts/publish-pages.sh` to publish the `web/` tree. It makes a fast-forward deployment commit and safely skips an unchanged website.

## Build the Android pilot

The APK bundles the website assets inside a WebView. It runs offline from first launch, uses the Android share chooser, and requests no Internet permission. Use Android 10 or later with an up-to-date Android System WebView. Website and APK journals are local to each installation.

On Linux x86_64, use a JDK with the compiler and jar modules, Bash, curl, unzip and zip. From the repository root:

```sh
./scripts/prepare-android-sdk.sh /workspace/scratch/spm-android-sdk
ANDROID_HOME=/workspace/scratch/spm-android-sdk \
  SPM_PILOT_KEY_DIR=/workspace/scratch/spm-local-signing \
  ./android/build.sh
```

On other hosts, install SDK Platform 36 and Build Tools 35.0.0 using Android Studio, set `ANDROID_HOME`, and run the Bash build script with the same prerequisites. The result is `dist/spm-pilot.apk`. Transfer it to the test device and open it to install, or use `adb install -r dist/spm-pilot.apk` on an attached test device.

The script preserves a local pilot key at the specified path. Keep that key to install subsequent pilot updates over the same package without losing test data. The local pilot signing configuration is for testing. A Play release requires owner-controlled production signing, an Android App Bundle and Play Console listing and declarations.

## Build the Google Play candidate

Run `ANDROID_HOME=/workspace/scratch/spm-android-sdk SPM_TOOL_CACHE=/workspace/scratch/spm-release-tools ./android/build.sh --bundle` to validate and write `dist/spm-release-unsigned.aab`. Run `python3 scripts/package_play_listing.py` to package the English and Romanian store assets. An owner-controlled upload signature and Play Console submission are still required. [Release instructions](docs/play-release.md)

## Verify the user flows

```sh
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
python3 tests/test_web.py
```

Set `CHROMIUM` to use an existing compatible Chromium executable. Tests use temporary browser profiles, start a local server, and cover bilingual workout logging, date rotation, recovery, minute actions, recipe bookmarks, sharing, local deletion and offline reload.

## Product scope

The weekly schedule includes Monday and Thursday strength sessions, alternate Saturday circuits and recovery days. The calendar anchors the alternating cycle to Saturday, 12 December 2026. A quick check-in records energy and optional sleep. The SPM minute offers one achievable daily action. The journal stores dated sets, loads and timed activities. Sharing exposes only the displayed training totals and date range.

The six kitchen entries adapt foods from the posters for bilingual readers. The pilot offers general wellness activities and meal ideas. Prolonged or dry fasting, medication, supplement regimens and hormone claims in the source material were excluded from user recommendations. The source posters and private OMHC documents are not distributed with the app.

See [the pilot brief](docs/pilot.md) for the source decisions, market test, and launch gates. Original training and food imagery was generated for this pilot. Barlow Condensed is bundled under the SIL Open Font License in `web/assets/OFL-BarlowCondensed.txt`.
