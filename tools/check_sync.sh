#!/usr/bin/env bash
# Verify the shared frontend copies in the product repos match this source of
# truth. Exit 1 with a diff summary on drift.
#
# In CI the product checkouts are not siblings. On a push to main (the moment
# a webui change becomes the new source of truth) the script clones the public
# product mirrors and compares for real, so a forgotten `make sync-*` fails.
# Pull-request runs stay local-only: a PR that changes static/ legitimately
# drifts from the products until it merges and syncs.
#
# CHECK_SYNC_REMOTE=auto|1|0 overrides the remote mode (default: auto).
set -euo pipefail
cd "$(dirname "$0")/.."

remote_mode="${CHECK_SYNC_REMOTE:-auto}"
do_remote=0
case "$remote_mode" in
  1) do_remote=1 ;;
  auto)
    if [ "${GITHUB_EVENT_NAME:-}" = "push" ] && [ "${GITHUB_REF:-}" = "refs/heads/main" ]; then
      do_remote=1
    fi
    ;;
esac

tmpdir=""
cleanup() { if [ -n "$tmpdir" ]; then rm -rf "$tmpdir"; fi; }
trap cleanup EXIT

fail=0
check() {
  local name=$1 dir=$2 repo=$3 sub=$4
  if [ ! -d "$dir" ]; then
    if [ "$do_remote" != 1 ]; then
      echo "SKIP $name ($dir missing; remote check runs on push to main)"
      return
    fi
    tmpdir=${tmpdir:-$(mktemp -d)}
    if ! git clone --depth 1 -q "https://github.com/xiqing85/${repo}.git" "$tmpdir/$repo"; then
      echo "FAIL $name (could not clone xiqing85/$repo)"
      fail=1
      return
    fi
    dir="$tmpdir/$repo/$sub"
  fi
  if diff -r -q static/ "$dir" > /dev/null 2>&1; then
    echo "OK   $name"
  else
    echo "DRIFT $name:"
    diff -r -q static/ "$dir" | sed 's/^/      /'
    fail=1
  fi
}
check mibee-eye-rs ../mibee-eye-rs/static mibee-eye-rs static
check mibee-eye-go ../mibee-eye-go/internal/web/static mibee-eye-go internal/web/static
check mibee-eye-hub ../mibee-eye-hub/crates/web/static mibee-eye-hub crates/web/static
exit $fail
