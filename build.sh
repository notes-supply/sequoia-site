#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p build
cp LICENSE server/public/license.txt
island() { blood build "$1.bw_call" -o "server/public/$2.wasm" --emit cdylib --target wasm32-unknown-unknown --opt z --lto full; }
jobs=()
island boot live & jobs+=($!)
island desk desk & jobs+=($!)
blood build server.main -o build/site.new & jobs+=($!)
if [ "${1:-}" = --check ]; then { blood check && blood lint && blood test; } & jobs+=($!); fi
failed=0
for job in "${jobs[@]}"; do wait "$job" || failed=1; done
[ "$failed" = 0 ]
build/site.new --pack
mv build/site.new build/site
