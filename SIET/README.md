# SIET Campus Atlas V13
27 December 2026 · Field-test build

Open **index.html** at the top level of the ZIP. Select **Explore campus**. **Tools** beside the search bar opens the visitor workspace. The existing map, 28 public places, two perimeter gates, 23 photos, five routing modes, settings and manual starts are available from the original controls.

- [V13 features and testing](docs/V13.md) covers the institutions dashboard, 100 additions and field limitations.
- [V12 changes and testing](docs/V12.md) covers the 100-item upgrade and field limitations.
- [V11 features and checks](docs/V11.md) covers navigation, the campus simulation, floor tools, language options and offline access.
- [V10 feature guide](docs/V10-features.md) lists the 62 requested items, limitations, and Floor studio.
- [V10 test report](docs/V10-QA.md) links to the test evidence.
- [Survey worksheet](docs/field-survey.csv) lists all 30 unsurveyed approaches.
- [Android Studio project](android/README.md) contains the wrapper source.
- [V9 development notes](docs/V9-README.md) retain the old instructions. Paths in that historical document were relative to this folder. Use the latest instructions here.

## Try the visitor app

1. Select Engineering and choose Engineering Entrance as the origin to preview a walk. Select Ground preview for a first-person route. Drag the distance control to inspect a turn.
2. Keep Live position as the start for GPS. Check the estimated building exit if the map detects an indoor start. Only when a usable fix reaches a connected path will live guidance take over. On vehicle trips use I’ve parked if the handoff is missed. Manual arrival requires confirmation.
3. Open Tools → Campus tour and choose a route, or Plan stops to build a walking itinerary. Use Next to move between legs manually. The route simulator works without changing GPS.
4. Choose Map & language to change language, day/night appearance, GPS smoothing, turn landmarks or haptics. Battery saver affects the next GPS request.
5. Add floor diagrams with Floor studio. Every building starts empty. Import or export a building JSON file, or load a published plan in the server edition. Room plans are separate from the V9 outdoor geometry.

Indoor estimates can drift. A route is a planning aid. All 30 approaches are estimates and the strict option stays unavailable until survey evidence exists. Wheelchair mode is provisional. Only recorded stairs can be filtered. Confirm physical access and signs. SOS opens a dialler or sharing interface and does not dispatch help. The app contains no verified evacuation plans.

## Run the full server

Use Node.js 24 from this SIET directory. All runtime web bundles are included. A new server starts with the V9 geometry and schema version 9. The application release is V12. Keep a separate STORE for field tests and back up any older database first.

```sh
node server.mjs setup
node server.mjs
```

Run setup once. Save its generated password privately. The login is admin. Visit http://127.0.0.1:8080/ on the same machine and /admin.html for staff tools. The two root Start-GPS launchers serve the standalone page only, at port 8765 on the same device. They do not launch staff services.

Use a working HTTPS origin for phone access to a shared server. Set SECURE=1 behind HTTPS, restrict the backend to the reverse proxy, and keep STORE private and persistent. The Dockerfile, Caddyfile, service unit, sample environment and Windows build script are in deploy. No hosting was provisioned. V9's optional Google account linking remains in docs/google.md.

To provision a separate staff login, run `node server.mjs user LOGIN ROLE`. Roles are student, faculty, hod, principal, coordinator, security and staff. Only admin can edit and publish the routing network. Use the role matrix in the feature guide. Keep duties and personal data to a minimum when publishing notices.

- A change on the map requires Review & publish. In Road access, pick a segment on the diagram, add a reason and confirm publication. Clients check the revision every 20 seconds in the foreground. Refresh manually after reconnecting. A live route stops when its map is superseded.
- Lost and found submissions are moderated. Issue receipts are stored on the reporting device. Public notices and staff assignments use the local SQLite database.
- A 15-minute live link exposes a recent approximate campus position to anyone who obtains it. The server keeps this in memory only. Keep the tab open. Stop sharing via the badge. The recipient loses a stale point after about 30 seconds. Restarting the server invalidates links. Use only on trusted HTTPS deployments. One-time sharing opens a system share sheet or copies text.
- The standalone page has local storage, file export and no shared feed. Report submission from a local file to a development server requires FILE_REPORTS=1 on that server and entering the address under Report an issue. This allows null-origin requests and should stay off on public deployments. The normal server visitor app submits to its own origin.
- CAMPUS_NAME sets the display label in Campus services. CAMPUS_DIRECTORY accepts JSON containing a list of objects with name and HTTPS url fields. Use a separate deployment, origin and database for each campus. Only SIET is modelled. Another geography needs its own surveyed dataset, projection and build.
- Weather and satellite imagery request campus coordinates only when activated. Public map and weather provider availability, terms, coverage and attribution need review before rollout. Voice recognition may involve the browser's speech service. The 2D map, 3D scene and routing work without network access.

## Backup and recovery

The server takes a SQLite snapshot on its first run each UTC day and checks hourly. Seven dated snapshots remain under STORE. Keep additional copies outside that directory. They contain account data, reports and local records. To restore a known snapshot, stop all processes using that database, back up STORE and run the command below with the actual date. Use the same STORE environment for all commands.

```sh
node server.mjs restore YYYY-MM-DD
```

The command checks integrity and preserves the current database in a separate pre-restore file. Start the server and verify the map and accounts. Restoring an older snapshot discards later changes from the active database. Review and rotate pre-restore copies separately.

## Build and test

The standalone builder uses the precompiled Three.js and QR bundle. Reproduce the ZIP root page with `node standalone.mjs ../index.html`. The output includes all model data, styles and reference photos. GPS, camera, clipboard, browser storage, file downloads and speech features vary by browser and operating system.

After editing src/campus.js or the bundled QR source, run `npm ci --prefix src`, `node src/compile.js` and then the standalone builder. src/QRCode contains the vendored QR source and licenses contains notices. KML, appearance metadata, route geometry and build scripts are under data. Run geometry changes in a copy so a fresh build does not replace reviewed campus data. The server persists approved changes separately from the embedded standalone map.

Run `npm test` for the main Node checks. The extended Linux suite needs /usr/bin/python3 with GDAL bindings, Python Playwright, Chromium and @napi-rs/canvas available to Node. Run `npm install --no-save @napi-rs/canvas` for the test dependency, set CHROME to a Chromium executable and run `sh tests/full.sh`. Tests use synthetic GPS, temporary local accounts, disposable databases and fixed loopback ports. Individual scripts can be run independently. No credentials or test databases are distributed.

| Code | Responsibility |
|---|---|
| web/app.mjs, guidance.mjs, route.mjs | Visitor UI, parking handoff, GPS, search and graph routing |
| web/tools.mjs, floors.mjs, locale.mjs, strings.mjs | Visitor tools, indoor editor and language resources |
| web/suite.mjs, field.mjs, life.mjs, profile.mjs, studio.mjs | V12 navigation, organisation, profiles and floor workflow |
| web/map.mjs, walk.mjs, src/campus.js | 2D, ground preview and interactive Three.js |
| server.mjs, ops.mjs, schema.sql | Server, authentication, operations and persistence |
| web/admin.mjs, survey.mjs | Moderation, maintenance, publishing and survey workflows |
| standalone.mjs, web/sw.js | Portable HTML and server-side app caching |

## Printable location cards

Open docs/SIET-QR-Sheet.html and print on A4 paper. The 28 place codes correspond to the public destinations in this build. Scan one under Tools → Scan QR or type the short code. Confirm the location before using it as the start. These codes identify the building or landmark only. They do not verify a door, floor or accessible path. Confirm sign placement on site and obtain campus approval before posting. Regenerate with `node qr-sheet.mjs` after changing the directory.
