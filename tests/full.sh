#!/bin/sh
set -eu
sh tests/check.sh
node tests/maps/connectivity.mjs
node tests/maps/audit.mjs
node tests/maps/exit-paths.mjs
node scripts/pages.mjs
node tests/integration/v14.mjs
python tests/integration/ops.py
python tests/browser/workbench.py
python tests/browser/desktop-navigation.py
python tests/browser/webgl-handoff.py
python tests/browser/print-qr.py
node tests/unit/v16.mjs
node tests/unit/v17.mjs
python tests/browser/v16.py index.html
python tests/browser/v17.py index.html
python tests/browser/highlights.py index.html
python tests/browser/v15.py index.html
for test in v10 field-replay stationary indoor2d indoor3d directory controls recovery soak workload permissions local-gps gps-switch; do
 python "tests/browser/$test.py" index.html
done
for test in location submission context cache browser; do
 python "tests/browser/$test.py"
done

python tests/integration/upgrade.py
for test in v11 v12 v13; do node "tests/unit/$test.mjs"; python "tests/browser/$test.py" index.html; done
