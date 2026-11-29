#!/usr/bin/env bash
# Copies from the `da` repo, which stays the source of truth: tokens, font, profile photo and
# the favicon (inverse logo on an ink tile, readable on any tab). Run it after any change there, then commit the result.
set -euo pipefail
DA="${DA_DIR:-$(cd "$(dirname "$0")/../../da" && pwd)}"
mkdir -p public/da/fonts public/photo
cp "$DA/tokens/tokens.css" public/da/tokens.css
cp "$DA/tokens/fonts/"* public/da/fonts/
cp "$DA/assets/photo/baptiste.webp" public/photo/baptiste.webp
cp "$DA/assets/logo/baptiste-dupuis-favicon.svg" public/favicon.svg
echo "DA synced from $DA"
