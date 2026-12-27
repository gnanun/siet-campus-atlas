# SIET Campus Atlas

Interactive 2D and 3D campus guide for SIET, Tumakuru. V13 opens with the Shridevi Group of Institutions dashboard. Its outdoor routing network covers 28 public destinations and the Engineering and Medical entrances.

## Live campus guide

[Open SIET Campus Atlas over HTTPS](https://gnanun.github.io/siet-campus-atlas/)

The [publishing workflow](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml) runs on each push to `main`. It tests the app, rebuilds the standalone HTML and uploads the verified `index.html`, install manifest, icons and offline worker to GitHub Pages. After deployment it fetches the HTTPS page and compares its checksum with the build. A failed build stops before publication. You can retry from the Actions tab.

The full repository and its history are public. The live page includes the photos and campus map. It does not run the Node server, staff dashboard or shared data services. Use the direct link in a browser and allow location when prompted. When an update is ready, finish your trip before reloading.

## V13

[Browse V13 features and field limitations](SIET/docs/V13.md). Choose **Explore campus** or find an institution and select **Directions** or **Floor studio**. The menu button toggles the map sidebar. The home button returns to the directory. [Go straight to the map](https://gnanun.github.io/siet-campus-atlas/?view=map).

## V12

[Explore the 100 V12 additions and test coverage](SIET/docs/V12.md). Open **Tools** for the new shortcuts. Choose **Customise** to edit the dashboard. Use **Compare routes** for estimated alternatives, **Floor studio** to work with a building diagram and **Study planner** to plan around classes. GPS predictions are visual estimates only.

## V11

[Explore all 60 V11 features, testing and limits](SIET/docs/V11.md). Open **Tools** to plan a walk, preview the 3D campus, work on floor plans or check GPS quality. Floor plans start empty unless you have saved or imported one. Traffic is simulated. All 30 outdoor approaches remain estimates.

## Get the current build

- [SIET-V13.html](html/SIET-V13.html) or [all versioned standalone pages](html/). Select **Download raw file** on the file page.
- [Complete source ZIP from main](https://github.com/gnanun/siet-campus-atlas/archive/refs/heads/main.zip). GitHub packages the current branch, including the HTML archive.
- [Build status](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml). After a direct push, wait for the green check before downloading. A failed build leaves the last generated pages in place.

## Run the guide

Open [index.html](index.html) from a local checkout. The standalone map includes the campus geometry and reference photos. Choose **Tools** for the trip planner, floor editor, QR scanner and other visitor features. Use a secure browser origin for GPS and camera permissions.

For the full web app, use Node.js 24 from the repository root.

```sh
cd SIET
node server.mjs
```

Open [the local server](http://127.0.0.1:8080/). See the [setup guide](SIET/README.md) to configure staff access, reports and backups.

## Make and test changes

Edit the source under [SIET](SIET/). Stage any new files before building so the checksum list includes them. To ship the source and both standalone copies in a single commit, run these commands from the repository root with Node.js 24 and Git.

```sh
cd SIET
npm ci --prefix src
node src/compile.js
npm test
node tests/indoor-graph.mjs
node tests/v11.mjs
node tests/animation.mjs
node tests/v12.mjs
node tests/v13.mjs
cd ..
node scripts/sync.mjs
node scripts/sync.mjs --check
```

Commit the source, compiled bundles, index.html, current versioned page and SHA256SUMS.txt together. GitHub Actions repeats the build on pushes to main and commits any missing generated updates after tests pass. A concurrent push cannot be overwritten by the workflow. Use the same commands locally if Actions is unavailable.

The builder takes the release number from the Campus Atlas title in SIET/web/index.html. When starting a new major version, increment that number and add its link to [the archive index](html/README.md). Previous version files stay unchanged. Server and Android code live in the full source ZIP. The standalone page contains the visitor app only. Never commit account data, reports, credentials or local databases.

## Project resources

- [V10 feature guide](SIET/docs/V10-features.md)
- [V10 QA results and limitations](SIET/docs/V10-QA.md)
- [Printable landmark cards](SIET/docs/SIET-QR-Sheet.html)
- [Entrance survey worksheet](SIET/docs/field-survey.csv)
- [Android Studio source](SIET/android/)

All 30 mapped approaches are estimates. Floor diagrams must be supplied or drawn for each building. The native wrapper is unbuilt, and verification on campus is pending. A desktop GPS replay failed in an extended WebGL run and passed in focused reruns. See the QA report before field testing.
