# SIET Campus Atlas V1 code audit

28 December 2026

This review covers the first-party web app, map geometry and routing, GPS guidance, admin and server operations, offline use, build output and the Android wrapper. The results below distinguish software tests from campus measurements. The [release workflow](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml) records the checks for each published commit.

## Findings and regression checks

| ID | Feature | Expected result | Observation and correction | Evidence |
| --- | --- | --- | --- | --- |
| A01 | Route network | Connect every distinct ordered pair | 756 pairs in each of five modes connected. A route on the graph does not establish physical accessibility. | Pass, maps/audit.mjs |
| A02 | Campus geometry | Keep roads and approaches clear of buildings | 71 road and path segments, 30 approaches and both named gates passed the geometry checks. | Pass, maps/geo.py |
| A03 | Exit previews | Follow an exterior path from a mapped door | 621 walking pairs across 23 exits, with 1,201 paths checked. | Pass, maps/exit-paths.mjs |
| A04 | GPS sequencing | Ignore older fixes delivered after a fresh position | The watch and one-shot callbacks could arrive out of order. The current watch now rejects older samples before they can clear the route. | Pass, browser/recovery.py |
| A05 | GPS arrivals | Reach each mapped door | All 30 simulated arrivals succeeded, including alternate doors. Live phone checks remain open. | Pass, browser/location.py |
| A06 | Vehicle guidance | Show estimated access and the final walk | The full warning was inside collapsed details. Manual previews now surface it with the final walking distance. Guidance recalculates after a location interruption. | Pass, browser/desktop-navigation.py and browser/webgl-handoff.py |
| A07 | Tour export | Save a playable silent 3D video | The recorder lacked the shared download function. Slow WebGL also produced a 110-byte header without frames. Recording now waits for rendering and releases its tracks. A Chromium export decoded to two non-blank frames in a software-rendering smoke test. | Pass, local Chromium and FFmpeg. Browser regression in browser/field.py |
| A08 | Floor publishing | Reject malformed data and invalid connections | JSON parsing and validation now run before the database write. The editor and server share one plan validator. Bad input returns HTTP 400. A stale revision returns 409. | Pass, integration/ops.py |
| A09 | Trip recovery | Remove a forgotten trip from the menu | The old shortcut could remain after clearing the session record. The shortcut now follows the saved destination and is removed on forget. Invalid and future timestamps are rejected. | Pass, browser/atlas.py |
| A10 | Offline use | Open Lite without a network connection | An offline query URL missed the server's cached root document. Navigation now uses the cached shell. All 23 cached photos and the Lite reload passed. Cache cleanup is restricted to this app's public cache prefix. | Pass, browser/cache.py |
| A11 | Reports and closures | Save reports and react to published road changes | The hosted and standalone clients submitted reports to an isolated SQLite server. The admin resolved them. Publishing a closure stopped active guidance and showed the new revision. | Pass, browser/submission.py and browser/workbench.py |
| A12 | Optional sign-in | Keep college login available if the identity SDK fails | The admin page now handles a missing SDK and initialization exceptions. The browser test substitutes an empty SDK. | Simulated provider, browser/desktop-navigation.py |
| A13 | Android | Respect Back, approximate location and email links | The wrapper now uses WebView history, accepts an existing approximate grant, clears dismissed prompts and handles email links. Edition links from packaged assets and the GPS launcher use the public download location. | Source review only for Android |
| A14 | Test maintenance | Exercise the current interface | Older checks addressed hidden controls and a previous turn layout. They now open the visible menus and verify route changes even when Chromium briefly reports an unavailable location between simulated fixes. | Repaired browser tests and expanded release workflow |

## Reproduction

Use Node 24 and the dependencies in the lockfile. Run `npm ci`, `npm run compile` and `node scripts/sync.mjs --check`. Run `sh tests/check.sh` for core checks or `sh tests/full.sh` for extended coverage. The local extended checks require Chromium, Python with Playwright and Pillow, and GDAL's Python bindings for the geometry audit. Set `CHROME` to the browser executable. Test filenames in the table are relative to `tests/`.

## Limits

- The 30 entrances remain estimates. Strict routing cannot claim surveyed access. Wheelchair results still require checks for gradients, steps, kerbs and lift access.
- Indoor routing tests use fixtures. No new floor plans, emergency exits or survey results were inferred.
- Browser geolocation was simulated. Verify permissions, actual locations, battery behaviour and parking handoff on campus. Test Android system Back and device permissions in a signed build. Check Safari on an iPhone.
- Authentication and reporting used local test services. The static Pages deployment does not host the optional SQLite backend. External identity accounts were not used.
- This is a functional and source-quality review. Third-party library internals, real traffic capacity and every possible hardware combination are outside the tested scope.

