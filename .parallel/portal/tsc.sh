#!/usr/bin/env bash
# Typecheck, one at a time, capped at 2 GB, so parallel shards cannot freeze
# the laptop (the desk was unreachable on 2 Dec). Exit code is tsc's.
cd "$(dirname "$0")/../.." || exit 2
exec flock /tmp/cle-media-tsc.lock systemd-run --user --scope -q -p MemoryMax=2G -p MemorySwapMax=0 nice npx tsc --noEmit -p "${1:-tsconfig.app.json}"
