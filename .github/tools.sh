#!/usr/bin/env bash
set -eu
version=$(grep -m1 -oE 'refs/tags/v[0-9.]+' package.lock | cut -dv -f2)
mkdir -p ~/tools
curl -fsSL "https://raw.githubusercontent.com/anomalyco/blood/v$version/tools/install/install.sh" | sh -s -- --version "$version" --root ~/tools/blood &
fetch() { curl -fsSL --retry 3 "$1" -o "$2" && echo "$3  $2" | sha256sum -c --quiet; }
fetch https://github.com/google/go-containerregistry/releases/download/v0.22.1/go-containerregistry_Linux_x86_64.tar.gz /tmp/crane.tgz 0ab7a1d6932a213aed964ce97666c3077fe691c8606413674a8b3e0b9ec4cda0
tar -xzf /tmp/crane.tgz -C ~/tools crane
fetch https://github.com/sigstore/cosign/releases/download/v3.1.7/cosign-linux-amd64 ~/tools/cosign 51c91de4d1a42872db0067b48518175e8cb08f6c1d53c21bdc8cb1c552f53afe
chmod +x ~/tools/cosign
wait $!
