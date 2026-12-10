#!/usr/bin/env bash
# Print the path to Google's verified bundletool release. Cache it outside the checkout.
set -euo pipefail
version=1.18.3
digest=a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29
cache=${SPM_TOOL_CACHE:-"${XDG_CACHE_HOME:-$HOME/.cache}/spm"}
mkdir -p "$cache"
jar="$cache/bundletool-all-$version.jar"
verify() { printf '%s  %s\n' "$digest" "$1" | sha256sum --check --status; }
if [[ ! -f "$jar" ]] || ! verify "$jar"; then
    download=$(mktemp "$cache/.bundletool.XXXXXX")
    trap 'rm -f -- "$download"' EXIT
    curl -fsSL --retry 2 "https://github.com/google/bundletool/releases/download/$version/bundletool-all-$version.jar" -o "$download"
    if ! verify "$download"; then
        echo 'bundletool checksum does not match the Google release.' >&2
        exit 1
    fi
    mv "$download" "$jar"
fi
printf '%s\n' "$jar"
