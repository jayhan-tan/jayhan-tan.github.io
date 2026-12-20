#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/.."

failed=()

if [ ! -d node_modules ]; then
  pnpm install --frozen-lockfile || failed+=("install")
fi

pnpm build || failed+=("build")

if [ ${#failed[@]} -gt 0 ]; then
  echo "FAILED: ${failed[*]}"
  exit 1
fi
echo "All checks passed"
