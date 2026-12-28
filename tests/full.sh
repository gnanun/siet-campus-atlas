#!/bin/sh
set -eu
sh tests/check.sh
node tests/maps/connectivity.mjs
node tests/maps/audit.mjs
node tests/maps/exit-paths.mjs
node scripts/pages.mjs
node tests/integration/publication.mjs
node tests/integration/archive.mjs
python tests/integration/ops.py
python tests/integration/resilience.py
python tests/browser/performance.py
python tests/browser/workbench.py
python tests/browser/desktop-navigation.py
python tests/browser/webgl-handoff.py
python tests/browser/print-qr.py
node tests/unit/animation.mjs
node tests/unit/worker.mjs
node tests/unit/workspace.mjs
node tests/unit/atlas.mjs
python tests/browser/workspace.py index.html
python tests/browser/atlas.py index.html
python tests/browser/highlights.py index.html
python tests/browser/responsive.py index.html
for test in visitor interruptions layers field-replay stationary indoor2d indoor3d directory controls recovery soak workload permissions local-gps gps-switch; do
 python "tests/browser/$test.py" index.html
done
for test in location submission context cache browser; do
 python "tests/browser/$test.py"
done

python tests/integration/upgrade.py
for test in journeys student field; do node "tests/unit/$test.mjs"; python "tests/browser/$test.py" index.html; done
