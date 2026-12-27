#!/bin/sh
set -eu
node -v
npm run verify
find backend frontend explore-campus scripts institutions -type f \( -name "*.js" -o -name "*.mjs" \) -exec node --check {} \;
npm test
/usr/bin/python3 tests/maps/geo.py
node tests/maps/survey.mjs
node tests/maps/strict-proof.mjs
node tests/maps/indoor-graph.mjs
node tests/maps/walk.mjs
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
node scripts/standalone.mjs "$tmp"
node tests/unit/standalone.mjs "$tmp"
