# SIET Campus Atlas V1 QA report

## System strength recheck · 28 December 2026

[Starting revision](https://github.com/gnanun/siet-campus-atlas/commit/b052934f5179b9d5cc60595b41b40ffafdad59ca) · [Release test runs](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml)

**14 focused checks passed, 0 failed.** I reproduced ten failure cases and verified their corrections. Three involved interrupted database changes, five involved delayed browser actions and two involved offline storage. These counts describe this recheck alone. The earlier assessment below has a separate scope.

The static site supports outdoor route planning. The optional Node server handles reports and live sharing. The server results below apply to that separate deployment. No load test ran against the public website.

| Test ID | Feature | Expected result | Actual result after correction | Status |
| --- | --- | --- | --- | --- |
| R01 | Mixed local load | Return valid maps and unique receipts | 96 reads and 24 reports completed with 12 workers | Pass |
| R02 | Concurrent map edits | Accept one edit per base revision | One commit, seven conflicts and an immediate read of revision 2 | Pass |
| R03 | New report | No report without a task | Forced task failure returned 503 and rolled back the report | Pass |
| R04 | Assignment | Keep owner and report status together | Forced report failure restored the original task and owner | Pass |
| R05 | Resolution | Keep task and report in sync | Forced report failure left both open | Pass |
| R06 | Server restart | Preserve map and receipt status | Revision 2 and 24 matching receipts, including one resolved | Pass |
| R07 | Close before camera permission | End stream without starting guidance | Tracks ended and no new bearing timer survived | Pass |
| R08 | Camera playback rejection | Release camera on error | All simulated tracks ended | Pass |
| R09 | Double tap on sharing | Start a single session | One start request | Pass |
| R10 | Leave while sharing starts | No position sent after cancellation | Stop requested, no push or sharing badge | Pass |
| R11 | Change away from a shared link | Ignore the late position | No shared pin returned | Pass |
| R12 | Pages worker | Permit online use when storage fails | Network returned the app, saved fallback worked offline with readable storage | Pass |
| R13 | Server worker | Permit online use despite cache failure | Denied storage, failed read and full quota handled, private requests excluded | Pass |
| R14 | Repeated manual previews | Clear destination, turns and progress after every trip | 100 cycles completed with stable listener and node counts | Pass |

### Measurements and fixes

- [Server test](../tests/integration/resilience.py) · Each report operation now uses one SQLite transaction. Temporary test triggers aborted the second write. This simulates statement failure, not loss of power or a damaged disk. Reads reuse the serialized map until its revision changes.
- Five alternating pairs of local 120-request runs gave median throughput of 357.2 requests/s before and 498.4 after. Median per-run 95th percentile latency changed from 43.2 to 35.3 ms. The highest post-change 95th percentile was 74.8 ms. Short runs vary with scheduling. These figures cannot establish a maximum visitor count.
- [Browser interruptions](../tests/browser/interruptions.py) · Camera cleanup is registered before the permission prompt. Sharing tracks pending requests and ignores obsolete responses. The test uses simulated media, positions and sharing responses. Closing a tab cannot guarantee delivery of a remote stop request during a network outage.
- [Worker tests](../tests/unit/worker.mjs) · Both workers fall back to the network if storage cannot open. If both storage and the network are unavailable, a fresh load still requires connectivity.
- [Repetition test](../tests/browser/soak.py) · The old test cleared search. The revised test explicitly ends the trip. After three warm-ups, Chromium 143 retained 1,511 DOM nodes and 167 listeners at both endpoints. Collected JavaScript heap went from 5.85 to 6.00 MB. This short 2D run cannot rule out long-session or GPU leaks.
- Static review covered 89 first-party JavaScript files in the selected source, build and test paths with ESLint 9 recommended rules and additional checks. The manifest delimiter now uses an explicit two-space pattern. The final scan returned no diagnostics. Bundled third-party internals were outside that scan.

**Release limits** · The five field and service checks below still apply. The 3,780 connected origin, destination and mode combinations establish graph connectivity only. All doors remain estimated. A campus survey is required for verified approaches, wheelchair access and strict routing. Real Android and iPhone GPS, compass and camera behaviour remain unverified.

## Earlier V1 validation

28 December 2026 · [Tested application](https://github.com/gnanun/siet-campus-atlas/commit/b4f80022cd08f39ca67c510770b4b1ea87cd4995) · [Validation log](https://github.com/gnanun/siet-campus-atlas/actions/runs/52241117798) · [Deployment checks](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml)

## Result

**58 automated checks passed, 0 failed. Three new defects were reproduced and corrected.** Five field and service checks remain open. This is software validation for V1. It does not certify real-world directions or accessibility.

Each row counts one test program or a cross-browser scenario. The total includes 30 browser programs, 25 unit, integration and map programs, and three additional browser-engine runs. The 3,780 route combinations are assertions within this set. Reruns, component assertions and skipped field work do not increase the pass count.

## Fixes and cleanup

| Observation before correction | Cause and change | Retest |
| --- | --- | --- |
| Verification failed from the extracted GitHub ZIP | The build always ran Git. Extracted copies now use the validated list of paths in the included checksum file. A checkout still uses Git. | TC-49 |
| Clearing weather could bring rain back | An earlier network response overwrote a later action. The map ignores outdated weather responses and incomplete measurements. | TC-21 |
| A missing satellite tile could hide roads | The app hid local road surfaces before the imagery was complete and restored them only if all tiles failed. The full plan now stays visible while loading and on incomplete imagery. Cancelled tile requests cannot change a later layer. | TC-21 |

Removed 47 unreferenced historical text logs. No visitor assets, building records, floor-guide folders, survey data, licenses, launchers or public downloads were removed. Of the 70 JavaScript files checked in the application source trees, 68 were reachable through the build and server entry points. The other two are service workers used separately by Pages and the optional server.

The map uses a local Canvas plan and a Three.js scene. The optional server loads MapLibre GL JS 5.24.2 for OpenStreetMap context. The standalone download links to OpenStreetMap. Satellite imagery is an optional Esri layer. Automated tests use controlled tile responses and check the external link targets.

The Engineering Entrance and Medical Entrance are on the same boundary edge. The three other road ends are internal starting points. They do not cut additional entrances in the campus wall. Model clearance from the asphalt is 3.125 m for Quarters West, 4.111 m for Quarters North and 3.500 m for the Mess. See [clearances](clearances.csv) and [gate coordinates](openings.csv).

## Test register

| Test ID | Feature | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | [Dashboard](../tests/browser/highlights.py) | Load the welcome screen and control the gallery | Group footer, auto-advance, pause, arrows and muted video worked. Touch controls checked at eight sizes. | Pass |
| TC-02 | [Visitor dashboard](../tests/browser/atlas.py) | Restore layout and saved settings | Screenshots matched at four widths. Kannada and Hindi labels, trip recovery and forgetting the trip passed. | Pass |
| TC-03 | [Workspace](../tests/browser/workspace.py) | Open the directory and replay a walk | Welcome, favourites, clusters, checkpoints, GIF export and manual road starts passed. | Pass |
| TC-04 | [Small screens](../tests/browser/responsive.py) | Keep controls and the trip sheet usable | Route tabs fit seven viewports. Back, permission fallback, library search, Kannada and JavaScript-off messaging passed. | Pass |
| TC-05 | [WebGL](../tests/browser/field.py) | Draw the campus and export a tour | 3D model controls, photo comparison, split view and video download and decode passed. | Pass |
| TC-06 | [Student tools](../tests/browser/student.py) | Exercise saved routes, study and plans | The scripted route, study and planning tasks finished without reported failures. | Pass |
| TC-07 | [Visitor tools](../tests/browser/visitor.py) | Keep mobile tools usable | 18 panels fit without horizontal overflow. QR, saved places, guest separation and simulated camera and speech ran. | Pass |
| TC-08 | [Local launchers](../tests/browser/local-gps.py) | Serve only the campus file and recover GPS | Both launchers served the expected bytes. Browser denial, retry, routing and stop worked. | Pass |
| TC-09 | [Hosted paths](../tests/browser/journeys.py) | Use a deployment below a URL prefix | Search, navigation, floor editor, planner, profiles, offline and visual scenarios completed. | Pass |
| TC-10 | [Manual to live](../tests/browser/gps-switch.py) | Restore GPS after each switch | Ten returns to live GPS succeeded at each of two widths. | Pass |
| TC-11 | [Position ordering](../tests/browser/recovery.py) | Preserve a fresh position when an old sample arrives | A delayed off-campus reading was ignored. Permission revocation, retry and page restoration passed. | Pass |
| TC-12 | [Vehicle handoff](../tests/browser/field-replay.py) | Avoid restarting the drive during the last walk | Ambiguous walk, manual parking, interrupted GPS, manual arrival and cancellation were exercised. | Pass |
| TC-13 | [2D exit preview](../tests/browser/indoor2d.py) | Start outdoor directions at a mapped door | Alternate doors, same-building behaviour, language changes and 19 building origins passed. | Pass |
| TC-14 | [3D exit preview](../tests/browser/indoor3d.py) | Keep GPS active through the outdoor handoff | Engineering to Canteen, weak signal and fresh-fix handoff worked in software WebGL. | Pass |
| TC-15 | [GPS access](../tests/browser/permissions.py) | Explain denial and permit manual fallback | Simulated denial, retry, approximate marker and stopping the watch passed. | Pass |
| TC-16 | [Search and controls](../tests/browser/controls.py) | Exclude roads and restricted records | Six categories, invalid searches, default GPS, recentering, photo decoding and seven main layouts passed. | Pass |
| TC-17 | [Stale location](../tests/browser/stationary.py) | Prevent guidance from a stale fix | Last-known status appeared after 25 seconds. Expiry and recovery passed with a simulated clock. | Pass |
| TC-18 | [Destination selection](../tests/browser/directory.py) | Select every place from either main gate | 54 non-self trips matched their destination headers and offered directions. | Pass |
| TC-19 | [Offline reload](../tests/browser/cache.py) | Keep map, gallery and Lite query available | Reopened offline, found 28 destinations and retrieved 23 cached images. | Pass |
| TC-20 | [MapLibre and OpenStreetMap](../tests/browser/context.py) | Load the optional map and recover from failure | Fixture tiles, attribution, marker and boundary loaded. Local guidance survived offline and forced WebGL loss. | Pass |
| TC-21 | [Weather and satellite recovery](../tests/browser/layers.py) | Keep cleared effects off and retain roads on tile failures | Delayed weather was ignored. Total and partial imagery failures, retry, removal and starting guidance passed. | Pass |
| TC-22 | [Printed directory](../tests/browser/print-qr.py) | Include all destination IDs | 28 IDs matched the map and printed on seven A4 pages. | Pass |
| TC-23 | [Simulated GPS](../tests/browser/location.py) | Handle all door arrivals and reroute | All 30 mapped door arrivals, denial, timeout, weak signal, reroute, vehicle handoff and stop passed. | Pass |
| TC-24 | [Issue reporting](../tests/browser/submission.py) | Persist both types of submissions | Hosted and standalone reports reached an isolated SQLite instance and could be resolved. | Pass |
| TC-25 | [Live changes](../tests/browser/workbench.py) | Respect revocation and closures | A live share was revoked. A published closure suspended guidance and exposed its reason. | Pass |
| TC-26 | [Hosted navigation](../tests/browser/desktop-navigation.py) | Return from manual travel to live guidance | Three vehicle modes, rerouting, arrivals, reporting and fallback from missing login SDK passed. | Pass |
| TC-27 | [Repeated use](../tests/browser/soak.py) | Avoid accumulating DOM nodes and handlers | 30 cycles after warmup. DOM nodes held at 1,638 and listeners at 185. Retained heap changed from 5.90 to 6.27 MB. | Pass |
| TC-28 | [Render workload](../tests/browser/workload.py) | Produce measurable aerial and ground frames | Measured 350 draw calls and 271,481 triangles aerially, 182 and 324,074 at ground level. No frame rate claim. | Pass |
| TC-29 | [3D to 2D](../tests/browser/webgl-handoff.py) | Preserve guidance after switching view | Three vehicle previews, simulated position updates, a recalculated route and arrival passed. | Pass |
| TC-30 | [End-to-end](../tests/browser/browser.py) | Keep hosted and standalone flows available | Mobile and desktop preview, GPS, reporting, admin, offline PWA, ground view and local report completed. | Pass |
| TC-31 | [Walking routes](../tests/unit/core.mjs) | Connect each pair with correct endpoints | 756 pairs, 710 alternatives, 56 bilingual searches and 28 coordinate round trips passed. | Pass |
| TC-32 | [Campus entrances](../tests/maps/access.mjs) | Allow exactly two named same-side openings | Engineering Entrance and Medical Entrance share one edge. Three internal road ends remained closed at the wall. 300 approach checks passed. | Pass |
| TC-33 | [Vehicle routing](../tests/maps/motor.mjs) | Drive to parking and walk when needed | 390 estimated journeys and the parking-closure checks passed. | Pass |
| TC-34 | [Identity verification](../tests/integration/identity.mjs) | Accept the valid test identity and reject mismatches | Local token and six negative-claim checks passed. | Pass |
| TC-35 | [Login roles](../tests/integration/google-flow.mjs) | Keep unlinked accounts out of staff tools | Local provider fixtures covered linked identities, denial, one-use challenges and admin separation. | Pass |
| TC-36 | [HTTP API](../tests/integration/api.mjs) | Return expected responses and enforce roles | 59 response checks passed, including revisions, reporting and logout. | Pass |
| TC-37 | [Floor routing](../tests/maps/indoor-graph.mjs) | Handle steps and disconnected floors | Synthetic competing paths, stair exclusion, reverse direction, disconnection and zero distance passed. | Pass |
| TC-38 | [Routing policy](../tests/maps/audit.mjs) | Do not invent surveyed access or silently walk | All five modes were checked. Reordered records, closed parking and closed driving segments passed. | Pass |
| TC-39 | [Outdoor clearance](../tests/maps/exit-paths.mjs) | Keep selected exits connected to exterior paths | 23 exits and 621 walking pairs yielded 1,201 checked paths including alternatives. | Pass |
| TC-40 | [Trip combinations](../tests/unit/journeys.mjs) | Route all valid distinct pairs in every mode | 3,780 journeys passed across walk, provisional wheelchair, bicycle, bike and car. | Pass |
| TC-41 | [Scene motion](../tests/unit/animation.mjs) | Respect hidden layers and motion settings | 200 frames covered vehicles, pedestrians, fountain and reduced motion. | Pass |
| TC-42 | [Navigation calculations](../tests/unit/student.mjs) | Keep prediction, calibration and GPX consistent | Calibration, drift, expiry, wrong direction and GPX fixtures passed. | Pass |
| TC-43 | [Field utilities](../tests/unit/field.mjs) | Compute access and route intersections | Directory, attendance, GPS, ink and intersection checks passed. | Pass |
| TC-44 | [Design validation](../tests/unit/workspace.mjs) | Catch problematic floor layouts | Templates, disconnected stairs, overlaps, marker positions and junctions passed. | Pass |
| TC-45 | [Map calculations](../tests/unit/atlas.mjs) | Transform floors and omit GPS coordinates from reports | Door suggestion, floor transforms, shadow and coordinate-free reporting passed. | Pass |
| TC-46 | [Database upgrade](../tests/integration/upgrade.py) | Keep prior data and allow repeated upgrades | Previous revision, counts, reports, default discovery and explicit store path checks passed. | Pass |
| TC-47 | [Operations](../tests/integration/ops.py) | Reject bad plans without overwriting saved data | Invalid data and stale revisions were rejected. Roles, live-share revoke and database recovery passed. | Pass |
| TC-48 | [Release assets](../tests/integration/publication.mjs) | Publish one V1 with correct records and images | Dashboard, 19 building records, 10 groups, logo, bundled photos, boundaries and public filenames matched. | Pass |
| TC-49 | [Source ZIP](../tests/integration/archive.mjs) | Verify and regenerate without Git metadata | Rebuilt a missing standalone file from an extracted tree. The HTML and checksum manifest matched exactly. | Pass |
| TC-50 | [Portable HTML](../tests/unit/standalone.mjs) | Bundle executable code and local images | One complete HTML document parsed with 23 photos, GPS and reporting code. | Pass |
| TC-51 | [Campus geometry](../tests/maps/geo.py) | Check model geometry against the supplied KML | 54 rings and one line matched within 7.2 mm of conversion rounding. 20 footprints, 71 segments and 30 approaches passed clearance checks. | Pass |
| TC-52 | [Driving and access network](../tests/maps/connectivity.mjs) | Keep every driving leg on a permitted road | No unreachable pairs. Each of three vehicle modes checked 1,446 driving legs including alternatives. | Pass |
| TC-53 | [Survey restriction](../tests/maps/strict-proof.mjs) | Reject unsupported strict routes | Synthetic surveyed connections worked. Estimated junctions and closed approaches stayed blocked. | Pass |
| TC-54 | [Survey editing](../tests/maps/survey.mjs) | Invalidate verification when a point moves | Drag, manual entry, undo, staging and invalid evidence checks passed. | Pass |
| TC-55 | [Ground preview](../tests/maps/walk.mjs) | Render each test destination | 78 ground renders ran at 26 destinations. | Pass |
| TC-56 | Chromium 143 | Complete the four-edition 2D smoke test | All four editions passed with no captured page exceptions. | Pass |
| TC-57 | Firefox 153 | Complete the four-edition 2D smoke test | All four editions passed with no captured page exceptions. | Pass |
| TC-58 | WebKit 26.5 | Complete the four-edition 2D smoke test | All four editions passed in the Linux WPE runner with no captured page exceptions. | Pass |

## Open verification

| ID | Feature | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| F-01 | On-campus GPS | Follow the outdoor path and recognize arrival | Controlled coordinates exercised the logic. Accuracy near real buildings, parking and battery use need a campus walk. | Device required |
| F-02 | Survey and accessibility | Confirm safe entrances, widths and slopes | All 30 approaches remain estimated. Strict mode stays disabled and wheelchair access is unverified. The model assumes four levels and 12.8 m for each building. | Site survey required |
| F-03 | Native Android and iOS | Verify hardware permissions, file handling and navigation | Android wrapper inspected. No signed APK build or iPhone Safari session was run. Linux WebKit does not verify iOS behaviour. | Device required |
| F-04 | Live integrations | Verify current tiles, weather and real sign-in | Mock services and local account fixtures exercised success and failure. Real provider availability, credentials and imagery freshness were not tested. | External services unverified |
| F-05 | Indoor plans and QR cards | Verify actual rooms and printed scans | Synthetic floor plans and print output were checked. No surveyed floor plans or physical camera scans were supplied. | Field verification required |

## Reproduction and scope

Install Node.js 24 and run `npm ci` and `npm run build` from the project root. The extended suite uses `sh tests/full.sh` with Chromium, Python, Playwright, Pillow and GDAL available to the geometry script. Set `CHROME` to the Chromium executable. The linked GitHub run covers the release workflow. Local checks supplement it with geometry, additional WebGL, repetition and browser-engine tests.

For TC-56 through TC-58, serve `site-dist` on loopback after running `node scripts/pages.mjs`. Test each portable edition with `?lite=1` to isolate Canvas behaviour. Use widths of 390 px for Full and Gallery and 1280 px for Lite and Model. Check default live position, search for “engg”, select Engineering, simulate location denial, choose Engineering Entrance, start and stop a preview, then switch the destination to Medical Entrance. Each test checked the first instruction and uncaught page exceptions.

The checks cover selected workflows and source paths. They do not demonstrate exhaustive event-handler coverage, zero memory leaks, every browser combination or a penetration test. The optional server was tested separately from the static Pages site.
