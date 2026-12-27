# SIET Digital Twin Campus Guide · V9
**Regression report · 26 December 2026**

V8 supplied the source, original campus export and comparison build. V9 passed **54 executed cases out of 54**. There were **0 final failures** and **6 pending checks** out of 60 planned. Rows group related assertions. The 3,780 origin–destination and mode combinations are included in the routing rows.

**Decision**  V9 is suitable for an offline demonstration and controlled pilot. Physical site access, live services and device compatibility remain unverified. No unresolved critical or major defect surfaced in the executed cases.

## Findings and corrections

Seven issues or missing controls were identified and corrected. The street map and visual improvements are separate additions.

| V8 finding | Cause and V9 correction | Evidence |
|---|---|---|
| Three extra through-routes | The boundary builder cut every inferred road end. Only the two official gate intervals now cut the wall. Three internal origins remain selectable. | access, geo, recovery |
| Manual origin left location active | Switching origin changed the menu without clearing the GPS watch. Both manual workflows now clear it and invalidate old callbacks. | controls, recovery |
| No control to return to the live marker | Fit campus reset the whole view. A location-centre button now appears after an accepted fix. | controls |
| Lost report text | Rebuilding the panel discarded the textarea. Drafts are kept separately by destination for the current session. | controls |
| Invalid login produced an uncaught rejection | Admin handlers now catch failed actions and display the response. | context2 |
| Canvas preview summary stayed at the start | The fallback slider changed only the preview canvas. It now updates remaining distance and restores progress on close. | controls |
| Page restoration could leave GPS stopped | The page hid the watch without restoring it. Only an active live watch resumes on a persisted return. | recovery |

## Test register

| Test ID | Feature | Expected result | Actual result | Status |
|---|---|---|---|---|
| TC-01 | Launch | Visitor app loads | WebGL2 map appeared at 390 × 844 and 1400 × 850 | Pass |
| TC-02 | Standalone | Complete local HTML | Rebuild matched the output byte for byte, including 23 local images | Pass |
| TC-03 | Dependency failure | Show a recoverable status | Blocked data request showed reload instructions | Pass |
| TC-04 | 2D mode | Retain destination and route | Plan remained usable after switching from 3D and back | Pass |
| TC-05 | WebGL unavailable | Offer the Canvas fallback | Plan, directory and ground preview opened with WebGL disabled | Pass |
| TC-06 | Context loss | Recover current journey | Forced context loss switched to the plan and retained directions | Pass |
| TC-07 | Street map | Load MapLibre on demand | 12 intercepted tile requests with local PNGs, visible credit and a loaded boundary and pin style | Pass |
| TC-08 | Offline street map | Preserve offline campus navigation | Unavailable message appeared, route still usable | Pass |
| TC-09 | Satellite review | Link to the selected destination | Checked Engineering coordinates and satellite parameter in external URL | Pass |
| TC-10 | KML input | Retain every feature | 54 polygons and one line, input rounding below 7.2 mm in local coordinates | Pass |
| TC-11 | Building footprints | Retain V8 placements | 20 polygons identical to V8, inside campus with no footprint overlap | Pass |
| TC-12 | Road surface | Keep at least 3.10 m from walls | Smallest gap 3.114 m, all vehicle segments on pavement | Pass |
| TC-13 | Rendered clearance | Detect road intersections beyond core footprints | No intersection in 29,859 projected building instance bounds against pavement and 6,834 road components | Pass |
| TC-14 | Gates | Exactly two gates on one side | Engineering Entrance and Medical Entrance on boundary segment 17 at KML centroids | Pass |
| TC-15 | Wall continuity | Block other boundary crossings | 20 wall segments checked and all three internal termini blocked from outside | Pass |
| TC-16 | Entrance approaches | Connect doors to usable network | 71 segments and 30 approaches passed geometry checks | Pass |
| TC-17 | Directory | Find every public destination | 28 destinations, 56 English and Kannada name lookups | Pass |
| TC-18 | Search exclusions | Hide roads and restricted places | Road, restricted name and invalid query returned no items | Pass |
| TC-19 | Filters | Correct category membership | All six category sets matched public records | Pass |
| TC-20 | Selection | Update title, alternatives and route | 54 browser journeys from both gates and 50 alternative selections passed | Pass |
| TC-21 | Default origin | Use GPS first | Live position selected on first destination | Pass |
| TC-22 | Manual origin | Retain manual choice and release tracking | Use as start, manual gate and three road ends worked. Late callback ignored | Pass |
| TC-23 | Recentre | Centre on a usable fix | Button appeared with a valid fix and changed the plan scale | Pass |
| TC-24 | GPS denial | Allow a manual start and retry | Denied permission reported, manual origin worked, retry restored tracking | Pass |
| TC-25 | GPS loss | Handle unavailable, weak and stale fixes | Unavailable, timeout, poor accuracy, stale fix, outside campus and obstruction cases handled | Pass |
| TC-26 | GPS lifecycle | Stop and restart cleanly | Zero-valued watch ID cleared and simulated page restoration re-enabled tracking | Pass |
| TC-27 | Arrival | Reach alternate doors | 30 simulated approaches reached their entrance state | Pass |
| TC-28 | Reroute | Respond to repeated off-route fixes | Simulated movement triggered a route change and subsequent arrival | Pass |
| TC-29 | Walking | Connect every distinct ordered pair | 756 of 756 reached, 710 alternatives, no sub-metre pairs | Pass |
| TC-30 | Wheelchair | Preserve connected model and forbid recorded stairs | 756 of 756 provisional journeys and a synthetic stairs exclusion | Pass |
| TC-31 | Car | Drive within permitted graph | 756 of 756 journeys, 1,446 drive legs including alternatives | Pass |
| TC-32 | Motorbike | Drive within permitted graph | 756 of 756 journeys, 1,446 drive legs including alternatives | Pass |
| TC-33 | Bicycle | Follow permitted segments | 756 of 756 journeys, 1,446 drive legs including alternatives | Pass |
| TC-34 | Parking | Hand off to walking | 390 motor and cycle tests, parking closure and simulated live handoff passed | Pass |
| TC-35 | Closures | Respect excluded approaches | Closed entrance and strict estimates filter removed affected routes | Pass |
| TC-36 | Distance and time | Update with progress | Engineering route showed 291 m and 4 min at start, 35 m and 1 min near the end | Pass |
| TC-37 | 3D player | Scrub, rewind, play and restore | At 109 m the next left was 143 m away. At 256 m the next turn was right. Arrival reached zero | Pass |
| TC-38 | 2D player | Keep remaining distance in sync | At 109 m it showed 182 m left. Five camera actions and close restored initial state | Pass |
| TC-39 | Plan controls | Handle map actions | Fit, rotate, compass, zoom in and out executed without uncaught errors | Pass |
| TC-40 | Settings | Apply and restore switches | Six preferences and 11 layer inputs toggled in both directions | Pass |
| TC-41 | Mobile and desktop | Keep key controls separate | Header, panel and navigation checked at seven sizes from 320 × 568 to 1440 × 900. Tour bar checked at two sizes | Pass |
| TC-42 | Language | Preserve in-progress input | English to Kannada and back retained report text under the same destination | Pass |
| TC-43 | Gallery | Open and decode each photo | 23 unique full-size photos opened and closed offline | Pass |
| TC-44 | Report handling | Validate empty text and unavailable endpoint | Empty draft prompted for text, invalid endpoint retained draft for retry | Pass |
| TC-45 | Server reports | Persist and resolve reports | Hosted and standalone reports written to disposable SQLite and resolved in dashboard | Pass |
| TC-46 | Administrator | Handle failed sign-in gracefully | Invalid credentials displayed without an unhandled promise rejection | Pass |
| TC-47 | Authorization | Restrict admin operations | Student role, signed-out requests and invalid edits rejected. Authorized edit persisted | Pass |
| TC-48 | Account integration | Validate local identity fixtures | Valid fixture and six negative claim cases, linked and unlinked accounts and challenge reuse checked with test keys | Pass |
| TC-49 | Survey tools | Stage an approach | Undo, coordinates and staging verified using simulated controls | Pass |
| TC-50 | Upgrade | Preserve past data | V8 revision, counts and report survived two upgrade attempts with exactly one V9 revision added | Pass |
| TC-51 | Offline PWA | Reload local app after connection loss | WebGL reload passed. Separate offline check returned all 23 cached photos | Pass |
| TC-52 | Short repetition run | Avoid accumulating handlers | 30 cycles after warmup. Counts stayed at 90 listeners and 372 DOM nodes after garbage collection | Pass |
| TC-53 | Source build | Compile and package corrected source | Node 24 syntax checks and bundle regeneration succeeded | Pass |
| TC-54 | Scene review | Check reference-led visual changes | Eight V9 camera views inspected including entrances, hospital, hostels and the revised junction | Pass |
| TC-55 | Field GPS | Confirm positions and prompts on site | Simulated positions only | Field test |
| TC-56 | Site accuracy | Verify all access, facade dimensions and wheelchair conditions | No measured field survey | Field test |
| TC-57 | Other browsers and hardware | Verify actual phones, Firefox, Safari, Edge and Windows launcher | Chromium on Linux and viewport emulation only | Device test |
| TC-58 | Live basemaps | Confirm real online tiles and satellite imagery | Local test tiles and URL checks only | External |
| TC-59 | College Google login | Sign in using a configured college account | Isolated test keys only | External |
| TC-60 | Voice output | Listen to both languages during a real trip | Preference switching tested, speech quality unverified | Device test |

## Retest notes

The first integrated run timed out waiting for live guidance after returning from manual mode. The replay now supplies a fresh simulated location after restarting the watch. Both screen sizes passed. A separate deterministic test rejects a 35-second-old fix before accepting a new one. This does not establish real phone acquisition time. The first map fixture used a browser assertion that the page policy blocked. A locator-based assertion passed with the policy intact. The deliberate 401, blocked startup request and disabled graphics tests produce expected console diagnostics.

## Rendering and performance

Chromium 158 used SwiftShader on Linux with Node 24.24.0. The main framebuffer at 1440 × 900 showed the following workload. These counts exclude shadow rendering and do not predict real-device frame rates.

| View | V8 triangles | V9 triangles | V8 draw calls | V9 draw calls |
|---|---:|---:|---:|---:|
| Campus | 249,624 | 265,232 | 293 | 297 |
| Engineering at ground level | 279,401 | 306,711 | 141 | 145 |

The additional mesh detail increases rendering work. The 2D plan remains available. During the short Canvas repetition run, retained heap went from 5.59 MB to 5.81 MB. Long-running memory stability and thermal performance were not tested. The register covers feature workflows and code review, without a line-by-line coverage or formal security certification.

## References and reproduction

The scene uses the supplied Digital Twin (2).kml and gallery. Photos 1, 2, 6 and 25 informed Engineering and the garden. Photos 7 and 8 informed the gate details. Photos 13, 17 and 23 informed the hospital. Photo 18 supplied general hostel details. The medical arch treatment and hostel assignment remain approximate. The V8 positions and four-storey building assumption remain in place.

See the source ZIP for the runnable tests, README, docs/clearances.csv, docs/approaches.csv, docs/network.csv, docs/openings.csv and docs/evidence. The hosted app loads MapLibre GL JS for the optional street map. Its raster test used local images and made no live tile requests. The standalone version opens external links for street and satellite context. The campus itself requires neither service.
