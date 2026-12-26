# SIET Campus Atlas V9 · Audit fix
26 December 2026 · Field-test build

The starting visitor build matched SIET-V9-Exit-Routes.html byte for byte. This package adds the revised visitor code to the previous complete V9 source tree. No campus survey, deployment or changes to existing server data took place.

**Result** — 20 test groups, 17 passed, 0 failed and 3 pending. Counts are by group, with individual route checks recorded separately. The scope covers this patch and selected regressions. The broader historical full.sh suite, physical GPS, real account providers and an exhaustive visual or third-party library review fall outside this run.

## Findings

Of the eight numbered audit findings, seven have a software correction or mitigation in this build. The eighth outcome still needed is delivery to a real campus report service (finding 6). The standalone page now offers local export and removes the misleading default address. Two data-dependent mitigations, the strict filter lock and the wheelchair warning, do not establish field accuracy. One additional defect found during development, a missing directions panel when a user confirmed parking during GPS loss, was fixed and replayed.

- **1 and 3.** All 30 approaches are estimated. Enabling strict filtering removed every route. The control now explains why it is disabled. Two different places with an open surveyed approach, a valid date and surveyor are the minimum to enable it. Strict routing also checks individual junctions. Wheelchair routes are explicitly unverified and require acknowledgement. Stairs, ramps, kerbs and grades need survey work.
- **2 and 4.** The GPS handler compared progress only to the drive when the automatic parking fix was missed. It now considers progress along the separate walking path, recent parking proximity and speed evidence. Ambiguous readings prompt confirmation. Manual parking works through a temporary loss of location. An equality check between two missing identifiers previously turned a road origin into a parking origin. Explicit identifier checks preserve direct gate drives and refuse inaccessible trips.
- **5 and 6.** Precise automatic arrival remains conservative. A confirmation lets users end a trip manually. Standalone reports save to JSON without adding GPS coordinates. Send appears only for a configured HTTPS origin or local developer address. Use a compatible server with the correct cross-origin policy. No production endpoint is included.
- **7 and 8.** Appearance and landmark settings moved into data. The 3D scene now receives the shared geometry and access helpers at runtime. The previous source shared logic but the bundler had embedded a second copy. Remaining physical details are model assumptions.
- The patch also consolidates translations, saves display preferences where browser storage permits, escapes additional fields and labels a stationary location as last known after 25 seconds. An old position cannot start a trip. A timer clears it after 60 seconds.

## Test record

| Test ID | Feature | Expected result | Actual result | Status |
|---|---|---|---|---|
| TC-01 | Build and standalone | Build without missing core assets | Syntax checks and standalone validation passed with 23 photos | Pass |
| TC-02 | Map and perimeter | Keep paths clear and two same-side gates | 71 segments and 30 approaches checked against model geometry, 20 building footprints checked, two gates matched | Pass |
| TC-03 | Normal routing | Each ordered pair connects | 756 of 756 for each of walk, wheelchair, car, bike and bicycle | Pass |
| TC-04 | Strict filter | Block estimated approaches and explain unavailable control | Zero strict routes in every mode, control disabled, synthetic surveyed pair connected, unverified junction and closed approach rejected | Pass |
| TC-05 | Survey validation | Reject incomplete evidence | Missing evidence and invalid dates rejected, synthetic record accepted | Pass |
| TC-06 | Wheelchair disclosure | Warn before using provisional paths | Label and acknowledgement checked, recorded stairs excluded in routing tests | Pass |
| TC-07 | Closures | Preserve real gate drives, reject impossible trips | All three vehicle modes retained drive legs to reachable gate, blocked trips that needed closed parking or closed roads | Pass |
| TC-08 | Parking handoff | Keep guidance on foot after walking away | Three vehicle modes completed simulated missed-parking trip, ambiguous trace prompted, manual override survived GPS loss | Pass |
| TC-09 | Arrival | Support automatic and manual finish | 30 simulated door arrivals plus cancel and confirm with weak GPS | Pass |
| TC-10 | GPS recovery | Reject stale fixes and recover | Denial, revocation, timeout, obstacle, recenter, expiry and retry cases passed | Pass |
| TC-11 | Indoor start in 2D | Offer outdoor preview from a mapped door | 19 named buildings routed to Engineering Entrance, mode and exit changes tested | Pass |
| TC-12 | Indoor start in 3D | Show preview then resume live routing | Chromium software WebGL ran Engineering to Canteen, exit changes, Kannada and simulated GPS handoff | Pass |
| TC-13 | Search, controls and preferences | Keep controls separate and save settings | Six categories, invalid search, 23 photos, seven layouts and settings reload checked | Pass |
| TC-14 | Issue reporting | Export offline and persist to a test server when configured | JSON download verified, web and standalone submissions reached local SQLite and were resolved in admin | Pass |
| TC-15 | Server and cache | Verify local endpoints and offline reload | 59 HTTP responses checked, hosted test app reloaded offline with all 23 photos | Pass |
| TC-16 | Data order | Preserve gate checks and sample routing after renaming and reordering | Reversed and renamed test data passed gate checks and matched one route. Altered scene appearance was not assessed | Pass |
| TC-17 | Ground preview | Render route frames | 78 simulated ground renders across 26 destinations completed | Pass |
| TC-18 | Field survey | Verify physical access, parking, routes and approach positions | 30 estimates remain. Field worksheet supplied | Pending |
| TC-19 | Phones | Check both languages on Android and iPhone inside campus | Browser simulation only. Check actual motion, GPS permissions, parking, arrival and wheelchair access with users | Pending |
| TC-20 | Production reports | Submit from phone over HTTPS and confirm receipt | No public deployment requested or production endpoint tested | Pending |

## Evidence and reproduction

See audit-evidence for the run logs. The baseline used every ordered pair of different searchable places and the first returned car route. Of 650 routes with a final walk, 629 had a walking vertex more than 10 m from the driving line. The supplied audit reported 442 of 459. Its selection method could not be reproduced exactly. This measure describes separation of paths, not how often GPS guidance fails. The baseline closure output records the number of paths followed by the number of vehicle legs. The patched route tests check that a real drive remains, or that there is no route when travel is impossible.

Use Node 24, a Python environment with Playwright, Chromium and the geometry dependencies in README. From SIET, set CHROME to your Chromium path and run the following checks. The submission test intentionally disables WebGL to exercise the 2D fallback, so WebGL warnings in its log are expected. The 3D test runs separately.

```sh
sh tests/check.sh
node tests/audit.mjs
node standalone.mjs ../rebuilt.html
for t in controls recovery stationary field-replay indoor2d indoor3d
do
  python "tests/$t.py" ../rebuilt.html
done
for t in location submission cache
do
  python "tests/$t.py"
done
```

Use field-survey.csv as a worksheet. Its starting coordinates are estimates. Record observed coordinates, date, surveyor, restrictions and evidence. Review results before editing the map. The worksheet is not an automatic import. Test approaches and the complete path between them on site. A building door preview provides outdoor directions only. No emergency or indoor route is verified.
