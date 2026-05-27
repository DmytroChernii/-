#!/usr/bin/env bash
#
# Build the entire project into a single deployable ./dist/ folder.
#
#   dist/
#   ├── index.html         <- main vanilla-JS app (Rates / Converter)
#   └── map/               <- React + TS app (Global Currency Map)
#       ├── index.html
#       ├── assets/
#       └── world-110m.json
#
# After running this, the `dist/` directory is self-contained — copy it to any
# static host (Netlify, GitHub Pages, Vercel, S3, etc.) and it just works.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DIST="$ROOT/dist"

echo "▸ Cleaning $DIST"
rm -rf "$DIST"
mkdir -p "$DIST"

echo "▸ Building React app (Vite outputs to ../dist/map per vite.config.ts)"
( cd "$ROOT/map" && npm run build )

echo "▸ Copying main index.html into dist/ (rewriting the Global Map link)"
# Source uses ./map/dist/index.html so the link works during local dev (before
# any build). In the deployable layout the React build lives at ./map/, so we
# rewrite the prefix. The explicit index.html on the end means it also works
# when opened via file:// where directory URLs don't auto-resolve.
sed 's|\./map/dist/|./map/|g' "$ROOT/index.html" > "$DIST/index.html"

echo ""
echo "✓ Done. Deployable folder: $DIST"
echo "  Local preview:  python3 -m http.server 8080 --directory \"$DIST\""
