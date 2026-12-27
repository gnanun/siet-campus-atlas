#!/bin/sh
set -eu
sh tests/check.sh
node tests/connectivity.mjs
node tests/audit.mjs
node tests/exit-paths.mjs
node standalone.mjs SIET-V12.html
python tests/ops.py
python tests/workbench.py
python tests/desktop-navigation.py
python tests/webgl-handoff.py
python tests/print-qr.py
for test in v10 field-replay stationary indoor2d indoor3d directory controls recovery soak workload permissions local-gps gps-switch; do
 python "tests/$test.py" SIET-V12.html
done
for test in location submission context cache upgrade browser; do
 python "tests/$test.py"
done
