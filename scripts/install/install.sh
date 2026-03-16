#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

pnpm install
pnpm build
pnpm smoke

echo "Symphony install and bootstrap complete."
