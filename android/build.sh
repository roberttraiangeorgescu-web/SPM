#!/usr/bin/env bash
# Build the sideloadable pilot with official Android SDK command-line tools.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
build_tools=${SPM_BUILD_TOOLS:-${ANDROID_HOME:?Set ANDROID_HOME or SPM_BUILD_TOOLS}/build-tools/35.0.0}
platform=${SPM_ANDROID_JAR:-${ANDROID_HOME:?Set ANDROID_HOME or SPM_ANDROID_JAR}/platforms/android-36/android.jar}
output=${1:-"$root/dist/spm-pilot.apk"}
mkdir -p "$(dirname "$output")"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/res/drawable-nodpi" "$tmp/classes" "$tmp/dex"
cp "$root/web/assets/icon-192.png" "$tmp/res/drawable-nodpi/spm.png"
"$build_tools/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$build_tools/aapt2" link -I "$platform" --manifest "$root/android/AndroidManifest.xml" \
    -A "$root/web" -R "$tmp/res.zip" --auto-add-overlay -o "$tmp/spm.apk"
java -m jdk.compiler/com.sun.tools.javac.Main -source 11 -target 11 -classpath "$platform" \
    -d "$tmp/classes" "$root/android/src/ro/spm/app/MainActivity.java"
java -m jdk.jartool/sun.tools.jar.Main --create --file "$tmp/classes.jar" -C "$tmp/classes" .
"$build_tools/d8" --min-api 29 --lib "$platform" --output "$tmp/dex" "$tmp/classes.jar"
(cd "$tmp/dex" && zip -q -0 "$tmp/spm.apk" classes.dex)
"$build_tools/zipalign" -f -p 4 "$tmp/spm.apk" "$tmp/aligned.apk"
# Keep the local pilot key outside source control so repeat builds can update the installation.
keydir=${SPM_PILOT_KEY_DIR:-"${XDG_DATA_HOME:-$HOME/.local/share}/spm-pilot"}
mkdir -p -m 700 "$keydir"
if [[ ! -f "$keydir/pilot.p12" ]]; then
    keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$keydir/pilot.p12" \
        -storepass android -keypass android -alias spm-pilot -keyalg RSA -keysize 2048 \
        -validity 3650 -dname "CN=SPM Local Pilot"
fi
"$build_tools/apksigner" sign --ks "$keydir/pilot.p12" --ks-key-alias spm-pilot \
    --ks-pass pass:android --v4-signing-enabled false --out "$output" "$tmp/aligned.apk"
"$build_tools/apksigner" verify --verbose "$output"
