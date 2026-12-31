#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p build
blood build live.bw_call -o server/public/live.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
blood build server.main -o build/site.new
mv build/site.new build/site
