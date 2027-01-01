#!/usr/bin/env bash
set -euo pipefail
crane auth login ghcr.io -u "$GITHUB_ACTOR" -p "$GITHUB_TOKEN" 2> /dev/null
commit=${1:-$GITHUB_SHA}
[[ $commit =~ ^[0-9a-f]{40}$ ]] || { echo "Give the full commit of an earlier release." >&2; exit 2; }
if [ -z "${1:-}" ]; then
  work=$(mktemp -d)
  same=(--sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode=a+rX)
  mkdir -p "$work/app"
  cp -R server/public "$work/app/public"
  tar "${same[@]}" -C "$work" -cf "$work/files.tar" app/public
  cp build/site "$work/app/site"
  tar "${same[@]}" -C "$work" -cf "$work/server.tar" app/site
  pushed=$(crane append -b "$BASE" -f "$work/files.tar" -f "$work/server.tar" -t "$IMAGE:$commit")
  cp -R deploy "$work/deploy"
  printf 'images:\n  - {name: site, newName: %s, digest: "%s"}\n' "$IMAGE" "${pushed#*@}" >> "$work/deploy/kustomization.yaml"
  tar "${same[@]}" -C "$work/deploy" -czf "$work/deploy.tgz" .
  signed=$(crane append --oci-empty-base -f "$work/deploy.tgz" -t "$RELEASE:$commit")
  for try in 1 2 3; do
    cosign sign --yes --new-bundle-format=false --use-signing-config=false "$signed" && break
    [ "$try" -lt 3 ]
    sleep "$try"
  done
  newest=$(git ls-remote "$GITHUB_SERVER_URL/$GITHUB_REPOSITORY" refs/heads/main | cut -f1)
  [ "$newest" = "$commit" ] || { echo "main has moved to $newest, which releases itself."; exit 0; }
fi
crane tag "$RELEASE:$commit" main
if [ -n "${RECEIVER:-}" ]; then curl -fsS --max-time 10 --retry 3 -X POST "$RECEIVER" > /dev/null; fi
echo "Released $commit" | tee -a "$GITHUB_STEP_SUMMARY"
