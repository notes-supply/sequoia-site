#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p build
blood build sky.bw_call -o server/public/sky.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
blood build server.main -o build/site.new
mv build/site.new build/site
