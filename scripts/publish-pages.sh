#!/usr/bin/env bash
# Publish the committed web tree as a normal fast-forward update of the Pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
commit=$(git rev-parse HEAD)
main_remote=$(git ls-remote --exit-code origin refs/heads/main)
if [[ ${main_remote%%[[:space:]]*} != "$commit" || -n $(git status --porcelain -- web) ]]; then
    echo 'Push the tested source commit to main and use a clean web directory before publishing.' >&2
    exit 1
fi
tree=$(git rev-parse "$commit:web")
pages_remote=$(git ls-remote origin refs/heads/gh-pages)
parents=()
if [[ -n "$pages_remote" ]]; then
    git fetch --no-tags origin refs/heads/gh-pages
    previous=$(git rev-parse FETCH_HEAD)
    if [[ $(git rev-parse "$previous^{tree}") == "$tree" ]]; then
        echo 'The Pages branch already contains this website.'
        exit 0
    fi
    parents=(-p "$previous")
fi
release=$(git commit-tree "$tree" "${parents[@]}" -m "Publish SPM website from $commit")
git push origin "$release:refs/heads/gh-pages"
