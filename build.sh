#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p build
for island in boot:live desk:desk; do
  blood build "${island%:*}.bw_call" -o "server/public/${island#*:}.wasm" --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
done
cp LICENSE server/public/license.txt
blood build server.main -o build/site.new
build/site.new --pack
mv build/site.new build/site
