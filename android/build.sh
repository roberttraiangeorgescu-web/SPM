#!/usr/bin/env bash
# Build the sideloadable APK or an unsigned Play App Bundle from the same sources.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
build_tools=${SPM_BUILD_TOOLS:-${ANDROID_HOME:?Set ANDROID_HOME or SPM_BUILD_TOOLS}/build-tools/35.0.0}
platform=${SPM_ANDROID_JAR:-${ANDROID_HOME:?Set ANDROID_HOME or SPM_ANDROID_JAR}/platforms/android-36/android.jar}
link_options=()
bundle=false
if [[ ${1:-} == --bundle ]]; then
    bundle=true
    shift
    link_options=(--proto-format)
fi
if [[ $# -gt 1 ]]; then
    echo 'Usage: android/build.sh [--bundle] [output-file]' >&2
    exit 2
fi
if $bundle; then
    output=${1:-"$root/dist/spm-release-unsigned.aab"}
    bundletool=$("$root/scripts/prepare-bundletool.sh")
else
    output=${1:-"$root/dist/spm-pilot.apk"}
fi
mkdir -p "$(dirname "$output")"
# Keep the temporary and final artifacts on the same filesystem for atomic replacement.
output_dir=$(cd "$(dirname "$output")" && pwd)
tmp=$(mktemp -d "$output_dir/.spm-build.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/res/drawable-nodpi" "$tmp/classes" "$tmp/dex"
cp "$root/web/assets/icon-192.png" "$tmp/res/drawable-nodpi/spm.png"
"$build_tools/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$build_tools/aapt2" link "${link_options[@]}" -I "$platform" --manifest "$root/android/AndroidManifest.xml" \
    -A "$root/web" -R "$tmp/res.zip" --auto-add-overlay -o "$tmp/spm.apk"
java -m jdk.compiler/com.sun.tools.javac.Main -source 11 -target 11 -classpath "$platform" \
    -d "$tmp/classes" "$root/android/src/ro/spm/app/MainActivity.java"
java -m jdk.jartool/sun.tools.jar.Main --create --file "$tmp/classes.jar" -C "$tmp/classes" .
"$build_tools/d8" --min-api 29 --lib "$platform" --output "$tmp/dex" "$tmp/classes.jar"
if $bundle; then
    mkdir -p "$tmp/base/manifest"
    unzip -q "$tmp/spm.apk" -d "$tmp/base"
    mv "$tmp/base/AndroidManifest.xml" "$tmp/base/manifest/"
    mv "$tmp/dex" "$tmp/base/dex"
    (cd "$tmp/base" && zip -qr "$tmp/base.zip" manifest dex res assets resources.pb)
    java -jar "$bundletool" build-bundle --modules="$tmp/base.zip" --output="$tmp/release.aab"
    java -jar "$bundletool" validate --bundle="$tmp/release.aab"
    mv "$tmp/release.aab" "$output"
else
    (cd "$tmp/dex" && zip -q -0 "$tmp/spm.apk" classes.dex)
    "$build_tools/zipalign" -f -p 4 "$tmp/spm.apk" "$tmp/aligned.apk"
    keydir=${SPM_PILOT_KEY_DIR:-"${XDG_DATA_HOME:-$HOME/.local/share}/spm-pilot"}
    mkdir -p -m 700 "$keydir"
    if [[ ! -f "$keydir/pilot.p12" ]]; then
        keytool -genkeypair -noprompt -storetype PKCS12 -keystore "$keydir/pilot.p12" \
            -storepass android -keypass android -alias spm-pilot -keyalg RSA -keysize 2048 \
            -validity 3650 -dname "CN=SPM Local Pilot"
    fi
    "$build_tools/apksigner" sign --ks "$keydir/pilot.p12" --ks-key-alias spm-pilot \
        --ks-pass pass:android --v4-signing-enabled false --out "$tmp/pilot.apk" "$tmp/aligned.apk"
    "$build_tools/apksigner" verify --verbose "$tmp/pilot.apk"
    mv "$tmp/pilot.apk" "$output"
fi
