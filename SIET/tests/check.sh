#!/bin/sh
set -eu
node -v
for file in server.mjs ops.mjs web/*.mjs web/sw.js; do node --check "$file"; done
npm test
/usr/bin/python3 tests/geo.py
node tests/survey.mjs
node tests/strict-proof.mjs
node tests/indoor-graph.mjs
node tests/walk.mjs
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
node standalone.mjs "$tmp"
node tests/standalone.mjs "$tmp"
