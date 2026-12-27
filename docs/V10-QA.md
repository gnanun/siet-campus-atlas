# V10 test report · SIET Campus Atlas
26 December 2026 · Candidate for supervised field testing

## Scope

The input was the SIET-V9-Audit-Fix archive. Its top-level HTML matched the standalone V9 file byte for byte. V10 was built in a separate directory. The map schema, KML and geometry revision remain at version 9 for database compatibility. The application version is 10.

Node 24, Python geometry tests, an isolated SQLite database and Chromium on Linux were used. Browser tests include mobile and desktop viewport sizes, simulated GPS via browser permissions and scripted fixes, software WebGL and forced 2D fallback. See [the feature checklist](V10-features.md) for the scope of the 62 items, including partial features, retained features, device-dependent features and prototypes. Test groups below combine many individual assertions. A passing group covers only the described observations.

## Results

**25 test groups** · 20 passed, 1 failed in the extended run, 4 pending outside verification. The independent reruns of GPS handoff passed. A consistent desktop result under heavy rendering remains open.

The printable card test matched 28 unique place codes to the public directory and verified a seven-page A4 print layout in Chromium. The survey editor test dragged a draft point and verified that a previously surveyed status reverted to estimated.


| Test ID | Area | Expected | Observation | Status |
|---|---|---|---|---|
| 01 | Application build | Self-contained visitor page | Syntax, inline scripts, geolocation handler and 23 embedded JPEGs checked | Pass |
| 02 | Geometry | Two same-side entrances and clear roads | Both gates, perimeter, 20 footprints, 71 road/path segments and 30 approaches checked against the model | Pass |
| 03 | Routing | 28 × 27 directed trips per mode | 756 connected in each of five modes, 3,780 total. Additional drive checks covered 1,446 legs per vehicle mode including alternatives | Pass |
| 04 | Access restrictions | Closed roads or parking cannot silently become a walking trip | Closure tests passed. All strict approaches stayed blocked. Synthetic surveyed pair connected. Invalid survey evidence rejected | Pass |
| 05 | Exit previews | Start at exterior door and stay clear of structures | 23 building exits, 621 exit-to-place pairs, 1,201 paths checked for endpoints and exterior clearance | Pass |
| 06 | Indoor starting GPS | Show a usable outdoor preview and hand back to GPS | Simulated 2D checks for 19 buildings, plus Engineering → Canteen in 3D including alternative exit and weak reading | Pass |
| 07 | Vehicle handoff | Handle parking and final walking segment | Car, bike and cycle missed-fix traces, ambiguous parking, manual override during GPS loss, cancellation and arrival replayed | Pass |
| 08 | Live location | Reject stale positions and recover | Permission denied, policy block, timeout, weak and off-campus locations, 25/60 second expiry, rerouting, 30 simulated arrivals, 20 manual/live switches | Pass |
| 09 | Search, gallery and layouts | Keep all public destinations accessible | 54 origin-to-place UI journeys from two gates, 50 alternative selections, six categories, 23 photos and seven layouts | Pass |
| 10 | V10 tools | Expose all sections and keep lists on screen | 18 panels at 390 px, mock speech search, saved and recent places, QR PNG export and manual QR start | Pass |
| 11 | Day planner and tours | Restore user items and follow stops | Next weekly class, guest isolation, itinerary advancement, medical tour and route simulation tested | Pass |
| 12 | Floor studio | Only route over entered links | Synthetic draft retained after reload, incorrect cross-floor link refused, lift route, room search, JSON export and stair exclusion tested | Pass |
| 13 | Safety and sensors | Exercise the interface without contacting anyone | Dialler link checked, local hazard export verified, camera stream and GPS simulated. No call or message sent | Pass |
| 14 | Language and appearance | Persist selected tools and handle optional services | Hindi hospital search, theme persistence, smoothing, landmarks, pin removal, mock rainfall and mock satellite tiles | Pass |
| 15 | Accounts and reports | Gate privileged operations and retain receipts | 59 HTTP responses, simulated identity provider, role separation, work orders, server and standalone report submission to test SQLite and resolution | Pass |
| 16 | Publication workflow | Moderate posts and interrupt outdated guidance | Staff post → visitor notice, closure → stopped guidance → refresh with reason, floor edit conflict and anonymous directory test | Pass |
| 17 | Location links | Restrict writer, allow link viewer, support revocation | Simulated start, invalid writer refusal, read, revoke and hosted visitor controls verified | Pass |
| 18 | Recovery | Retain old data and allow backup recovery | Synthetic V8 upgrade was idempotent. SQLite snapshot restored in disposable storage with prior copy and integrity check | Pass |
| 19 | Offline and fallback | Retain access when services are unavailable | Both loopback launchers, offline hosted reload and all cached photos, MapLibre fixture tiles, simulated network loss and forced WebGL context loss checked | Pass |
| 20 | Repeated operation | Avoid event-listener growth | 30 selection and stop cycles after warmup. Listener count held at 96. Short-run diagnostic only | Pass |
| 21 | Integrated WebGL | Play, rewind, navigate and resolve reports | 390 px passed. At 1400 px preview playback, rewind, view switching and vehicle modes passed. The extended test then reported GPS unavailable instead of Route changed. Separate browser reruns passed at both sizes | Fail in extended run |
| 22 | Android binary | Build and install on a real handset | Android source and manifest included. No Android SDK or Gradle build available | Pending |
| 23 | Real campus verification | Verify building plans, doors, GPS drift, parking and accessible paths | No field survey, physical phone or actual floor plans. All 30 approaches remain estimates | Pending |
| 24 | Device services | Confirm real compass, QR decoding, camera, speech, vibration, browser downloads and accessibility | API tests, mocks and code review only. Check Android, iPhone and assistive technology | Pending |
| 25 | Outside services | Verify live imagery, weather, Google identity, multi-site deployments and HTTPS delivery | No deployment. Local server, temporary accounts and fixture responses used | Pending |

## Findings during development

An experimental single-fix reroute changed the visible status too early. Restoring the two-reading rule made the V9 rerouting replay pass. In an early full WebGL run the desktop browser reported weak GPS after a delayed position update. Software rendering now limits desktop framebuffer width to 900 pixels and skips GPU shadow maps while retaining contact shading. Hardware rendering keeps its higher detail. GPS freshness checks remain unchanged. The desktop playback check also exposed a timeline stall while waiting for a rendered frame. The player now advances on a separate timer and pauses when hidden. Playback and rewind subsequently passed at both sizes.

### Desktop reroute under load

The long Chromium run completed the 390 px sequence and reached GPS after multiple 3D previews at 1400 px. During two simulated off-route updates the browser showed GPS unavailable. The expected reroute did not appear inside the test timeout. This is recorded in browser.txt. That run ended before its remaining admin and offline checks. The separate recovery, cache, submission and workbench suites exercise these areas.

The same reroute and arrival were subsequently observed in standalone 2D checks and in dedicated hosted 2D tests at 390 and 1400 px. The latter also verified admin edits and report resolution. A focused 1400 px software WebGL → 2D handoff test passed with the harness waiting for confirmed delivery of each GPS sample. The exact cause of the intermittent error under load remains unconfirmed. Check fresh location and use Retry GPS after signal loss. Reproduce with tests/browser.py, tests/desktop-navigation.py and tests/webgl-handoff.py. Do not infer field reliability from these replays.

## Evidence and reproduction

The V10-evidence directory contains group logs from the build and targeted retests. Some regression checks ran before the final language and software-rendering adjustments. The browser submission test deliberately disables WebGL and records fallback warnings. The context tests deliberately cause a denied login and failed data fetch. Local launcher tests deliberately request a forbidden file. These error messages are expected in those logs.

Run from SIET using the setup in README.md. The full runner also includes optional rendering telemetry. Run `node tests/audit.mjs` for the five-mode matrix, `node tests/exit-paths.mjs` for exterior paths, `python tests/v10.py ../index.html` for tools, `python tests/ops.py` for isolated server operations and `python tests/workbench.py` for publishing. Avoid running against live campus databases.

Before any public release check all routes and issues in the field, review external-service terms, privacy, authenticated access and backups, and supply approved floor diagrams. The local profile is a convenience setting. It does not verify student identity. This build cannot guarantee step-free access or emergency guidance.
