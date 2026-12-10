#!/usr/bin/env bash
# Minimal, user-owned Linux x86_64 SDK for the APK pilot. No system install required.
set -euo pipefail
sdk=${1:?Usage: prepare-android-sdk.sh /path/to/sdk}
if [[ $(uname -sm) != 'Linux x86_64' ]]; then
    echo 'For other hosts, use Android Studio SDK Manager (platform 36, build-tools 35.0.0).' >&2
    exit 1
fi
mkdir -p "$sdk"
tmp=$(mktemp -d "$sdk/.prepare.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
install_archive() {
    local archive=$1 checksum=$2 root=$3 destination=$4
    local stamp="$destination/.spm-archive-sha256"
    if [[ -f "$stamp" && $(cat "$stamp") == "$checksum" ]]; then return; fi
    if [[ -e "$destination" ]]; then
        echo "Existing SDK component at $destination. Use SDK Manager or choose an empty SDK directory." >&2
        exit 1
    fi
    curl -fsSL --retry 2 "https://dl.google.com/android/repository/$archive" -o "$tmp/$archive"
    printf '%s  %s\n' "$checksum" "$tmp/$archive" | sha256sum --check
    unzip -q "$tmp/$archive" -d "$tmp"
    printf '%s\n' "$checksum" > "$tmp/$root/.spm-archive-sha256"
    mkdir -p "$(dirname "$destination")"
    mv -T "$tmp/$root" "$destination"
}
install_archive platform-36_r02.zip 37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e android-36 "$sdk/platforms/android-36"
install_archive build-tools_r35_linux.zip bd3a4966912eb8b30ed0d00b0cda6b6543b949d5ffe00bea54c04c81e1561d88 android-15 "$sdk/build-tools/35.0.0"
test -s "$sdk/platforms/android-36/android.jar"
"$sdk/build-tools/35.0.0/aapt2" version
