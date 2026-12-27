# SIET Campus Atlas V9 · Audit fix

Start with [the audit results and limitations](docs/V9-audit.md). The standalone index.html at the ZIP root includes the exit preview and the new guidance controls. It is suitable for field testing. All mapped approaches are estimates. This map has no verified indoor or emergency routes.

**Guidance** uses the selected building door for an outdoor preview until a usable GPS position connects to the path. For a trip via Parking, use **I’ve parked** if the automatic handoff is missed. Confirm **I’ve arrived** to end guidance manually. Confirm the selected building and door yourself before walking.

**Data** lives in web/campus.json. data/appearance.json supplies visual settings to data/build.py. The 3D renderer now receives the same route helpers as the plan. web/guidance.mjs tracks parking progress and web/strings.mjs holds the translation dictionary. Use a fresh STORE to test this package. Existing custom database revisions do not automatically gain the new visual metadata. Back up and reconcile any custom changes before migrating.

**Testing** uses Node 24 and Python with Playwright and Chromium. Run from SIET with CHROME set to your browser executable. See docs/V9-audit.md for commands and evidence. The older GPS and V9 reports are historical.

This release uses **Digital Twin (2).kml**. It is a local Three.js campus with a synchronized Canvas plan and a Node.js server. No tile service, base map, external font, API key or account is required to explore. The satellite review link is optional. It opens a separate site for the chosen destination.

## V9 GPS update

The standalone visitor page is now index.html at the top level of the extracted package. See READ-ME.txt beside that file for phone and laptop steps. For GPS, the two local viewer servers run on 127.0.0.1 port 8765. Only one is needed. Their Python or Node.js process must run on the device using GPS. The complete application below still runs on port 8080. For shared access, serve the visitor page or the complete application over HTTPS. Do not publish the source folder or local launch scripts as a website.

For earlier background see [GPS test results](docs/GPS-update.md).

## V9 changes

Open the standalone HTML beside this folder to explore offline. The Node server adds saved reports, sign-in, administration, optional MapLibre streets and installable offline caching. Choose a destination and expand Details to see the online options. The hosted street map requests OpenStreetMap tiles only when opened, shows the destination and campus perimeter, and requires internet access and WebGL. The standalone version links out to OpenStreetMap. Satellite review opens an external Google Maps page in either version. The GPS position stays in the campus viewer. Review the tile provider policy before public deployment at https://operations.osmfoundation.org/policies/tiles/.

Only the Engineering and Medical entrances cross the perimeter. The three previously inferred extra cuts are closed. Their internal road ends remain valid origins. Switching to a manual origin releases the GPS watch. After a valid location update the ◎ control centres the map. Draft reports stay in memory for the selected destination across changes of language. Refreshing the page discards unsent text.

The visual update uses the supplied reference images for the Engineering entrance bay, fountain court, gate ornament, hospital portico and hostel balconies. The gate trim, vegetation, colours, dimensions and generic hostel details are interpretations. No source photo establishes every building height. The shared four-storey model remains provisional. The older mapping documents record previous decisions. Use the V9 test report and CSV files for the current layout.

The imported building footprints are unchanged from V8. Separate corridors now define the route geometry and asphalt width. The road network bends around both quarters and the Mess. Three new paved footways, low planting and setback entrances fill the spaces between these buildings and the kerbs. The sitewide audit in tests/geo.py checks every exported road polygon against all building footprints. See docs/clearances.csv for the model distances. The original KML is retained. The alignments, planting and setbacks are estimates pending field verification.

The V9 map is a new database revision. Use a new STORE for testing. Back up existing revisions before following the upgrade instructions below.

Use Ground preview to scrub or play a route. The turn banner and route summary now follow the preview distance, including parking transitions. Closing the player restores real progress. Previewing never advances the GPS position. In live mode a new usable GPS update takes priority. Approximate the preview speed at 9 m/s on a fast device. The player slows down on devices with slow rendering. Arrival times use travel mode speeds, independent of preview playback speed.

To reproduce the screenshots, generate index.html, install Python Playwright, set CHROME to a Chromium executable and run `python tests/screenshots.py index.html screenshots`. For the complete route matrix run `node tests/connectivity.mjs` in addition to the checks at the end of this document.

## Run on Windows

1. Extract the ZIP and open the SIET folder. Install Node.js 24 if needed.
2. Double-click Start-Windows.cmd, or run the command below from PowerShell in that folder.
3. Visit http://localhost:8080 and allow location only if you want live navigation. Stop the server with Ctrl+C.

    node server.mjs

No runtime npm install is needed. On macOS and Linux use the same Node command. To try the campus with no server, open the separate index.html in a modern browser. The ZIP includes a copy beside the SIET folder. Rebuild it with `node standalone.mjs index.html`. For best results enable hardware acceleration and WebGL 2. A software graphics driver can take time to draw the first frame. The plan and route strip remain available in the 2D fallback.

## Try it

- Search for **engg** and choose Engineering. From defaults to Live position. If away from campus, select Engineering Entrance under From. Choose Fountain lobby. The two walk routes go around different sides of the fountain. The shared entrance is a separate option.
- Try Medical Entrance to Hospital. Medical College has three door choices. ITI is beside Boys Mess. Search includes English, Kannada, partial names and aliases. The three internal road ends are available as origins only.
- Select a destination or label. Drag to orbit, right-drag to pan, use the wheel or pinch to zoom, or use the compass to face north. Use 2D to inspect the network and 3D to return. Use Walk to enter the ground view, drag to look and use the on-screen arrows, WASD or arrow keys to move. Ground preview follows the chosen route with a distance slider and play/pause. Press / for search. Escape closes a dialog or route preview.
- Blue indicates walking or wheelchair travel. Purple marks vehicle or bicycle travel. Motorbike, bicycle and car previews use permitted model roads and finish on foot from Parking for ordinary facilities. Between gates, vehicle travel stays on the road. A building start may include a walk to a pickup junction. A parking origin is treated as already parked.
- Choose Kannada in the header. Settings controls voice, text size, contrast, motion, heading and layers. The strict filter is disabled until two places have open surveyed approaches with survey dates and surveyors. Even then, an unverified junction can prevent a strict route.
- GPS uses the browser's location service. Phones need a secure origin for reliable permission support. A phone's localhost is the phone itself. Use HTTPS when hosting for other devices. Press GPS to stop a watch. Use the From menu to return to Live position or use a manual start. The map does not send your coordinates to the server.
- Distances measure the selected network path from the snapped position. The panel reports the offset separately. ETA assumes walking 78 m/min, wheelchair 60, bicycle 150 and motor vehicles 210. These are planning values. Time shown uses the device clock.

**Accuracy limits.** Only navigate where access is permitted. Doorways inside mapped polygons, road centrelines, wall cuts and access policies are estimates. Wheelchair mode excludes recorded stairs and uses provisional links. The KML supplies no ramps, gradients or kerb measurements. Check these on site. Unidentified buildings are rendered and excluded from public routes. The world has a flat local grade and modelled materials. See [V6 navigation history](docs/V6.md), [the mapping audit](docs/V5.md) and the coordinate CSVs.

## Reports and administration

The standalone page exports a JSON issue locally. To send it, enter the origin of a compatible report service that accepts requests from the page. Sending is hidden until a valid HTTPS origin or local development address is entered. For administrator workflows use the full server URL. A successful report creates an SQLite row and returns its ID. The offline page can submit to a running local server when FILE_REPORTS=1 is set, as in the Windows launcher. On PowerShell use `$env:FILE_REPORTS="1"` before starting Node to enable this manually. This opts the public report endpoint into requests from file origins, which browsers represent as null. Keep this flag off on public deployments. A disconnected browser cannot deliver reports. Retry a failed submission after reconnecting. Live login and report management require the server.

To initialize an administrator, run once in the SIET folder and keep the generated password private.

    node server.mjs setup

Open http://localhost:8080/admin.html to sign in as admin. Resolve reports, inspect counts or edit a revision. The survey editor accepts GPS fixes, manually entered coordinates and map clicks. Select an existing entrance or add a new one. Check the proposed approach before publishing. For a college account use `node server.mjs user LOGIN student`. See [Google configuration](docs/google.md) for optional sign-in. Real Google access requires a registered client and linked college identity. The public map needs neither. Administrative controls use English.

For a new installation, the server seeds store/atlas.db automatically. When deliberately reusing an earlier database, first stop the old server and back up its STORE directory. Set STORE to the backed-up working copy. Run `node server.mjs upgrade` to append the V9 seed while keeping older revisions, users and reports. Manually reconcile any custom layout edits before publication. A new versioned layout takes priority over older edits. For changes to baked road paving or the perimeter, regenerate the geometry before creating a new database. Review prior mapping changes separately.

## Deployment

Serve the application from the root of a dedicated HTTPS origin. Configure HOST, PORT, STORE and SECURE=1 behind TLS. The deploy folder includes Caddy, systemd and Docker examples. For Docker run the following from SIET. Map a domain to your host and point the provided Caddy configuration at the loopback port. Replace DOMAIN with your actual hostname.

    docker build -f deploy/Dockerfile -t siet-v9 .
    docker volume create siet-data
    docker run --rm -v siet-data:/state siet-v9 node server.mjs setup
    docker run -d --restart unless-stopped -p 127.0.0.1:8080:8080 -v siet-data:/state --name siet siet-v9

For systemd place SIET in /opt/siet, create the siet service account, install Node 24, install deploy/siet.service under /etc/systemd/system, provision the admin using the same STORE and service user and enable the service. Keep the database outside web. Back it up regularly. The PWA caches the map, data and gallery on first load. Visit online after a revision to refresh cached content. Static-only hosting can serve the standalone file with no backend features.

## Source and build

| Location | Purpose |
|---|---|
| data/source.kml, base.json | Original file and local-metre conversion |
| data/import.py, build.py, approaches.py | Geometry, permissions, paving, doors and wall generation |
| web/index.html, style.css, app.mjs | Visitor interface, GPS, ETA, language, gallery and reports |
| web/route.mjs, map.mjs, walk.mjs | Network solver, plan and fallback walkthrough |
| src/campus.js, web/scene.js | Editable Three.js source and prebuilt browser bundle |
| server.mjs, schema.sql, web/admin*, web/survey.mjs | Node, SQLite, administration and surveys |
| src/google.js, google.mjs | Google token verifier and production bundle |
| web/photos, licenses, deploy, tests, docs | Local images, notices, deployment, QA and evidence |

Node 24 runs both app and tests. Rebuild the production bundles only after source changes using `npm ci --prefix src` then `node src/compile.js`. The lockfile pins Three.js, MapLibre GL JS, jose and esbuild. To regenerate the campus use a Python 3 environment with GDAL/OGR and GEOS, then run `python3 data/import.py`, `python3 data/build.py` and `python3 tests/geo.py`. The associations are specific to this 55-feature export. Review placemark ordering when changing the source. Rebuild the standalone file last and verify with a fresh STORE.

Run `npm test` for routing, closures, identity and API checks. For the extended Linux checks install GDAL Python bindings for /usr/bin/python3 and install @napi-rs/canvas in the root via `npm install --no-save --package-lock=false @napi-rs/canvas`, then run `sh tests/check.sh`. For browser tests install Python Playwright and set CHROME to the path of a Chromium executable. Run `python tests/browser.py` and `python tests/location.py`. They use disposable local data and simulated movement. No production accounts are used. The tests expect ports 18765 and 18766 to be free.

For a browser check of the complete destination directory and the official gate origins run `python tests/directory.py index.html`. Run `python tests/submission.py` to exercise reports with WebGL deliberately disabled. The latter uses port 18774. Test accounts live only in disposable test databases. See docs/tests.txt for V9 results.

## Additional QA

The evidence files are in docs/evidence. The base logs refer to the V8 baseline. The browser2 and context2 logs are final V9 runs. The context test deliberately returns an invalid login and simulates a lost network. The submission test deliberately disables WebGL. Those cases log expected errors.

With the requirements above installed and CHROME set, run the following from SIET.

    node standalone.mjs index.html
    node tests/connectivity.mjs
    python tests/controls.py index.html
    python tests/recovery.py index.html
    python tests/soak.py index.html
    python tests/cache.py
    python tests/context.py
    python tests/upgrade.py
    python tests/workload.py index.html

Use a clean test database. The upgrade script uses a temporary synthetic V8 revision by default and accepts the V8 web/campus.json as its optional argument. The release run used the original V8 data. Street tiles are replaced with local image fixtures only during the context test. Live application code uses the online tile service. Location and route measurements remain estimates until an on-site survey.
