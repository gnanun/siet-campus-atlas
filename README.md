# SIET Campus Atlas

Interactive 2D and 3D campus guide for SIET, Tumakuru. This repository starts from the V10 field-test build. Its outdoor routing network covers 28 public destinations and the Engineering and Medical entrances.

## Run the guide

Open [index.html](index.html) from a local checkout. The standalone map includes the campus geometry and reference photos. Choose **Tools** for the trip planner, floor editor, QR scanner and other visitor features. Use a secure browser origin for GPS and camera permissions.

For the full web app, use Node.js 24 from the repository root.

```sh
cd SIET
node server.mjs
```

Open [the local server](http://127.0.0.1:8080/). See the [setup guide](SIET/README.md) to configure staff access, reports and backups.

## Make and test changes

Edit the source under [SIET](SIET/). Rebuild the standalone page after changing the app. From the repository root, run the following commands.

```sh
cd SIET
npm test
node standalone.mjs ../index.html
node tests/standalone.mjs ../index.html
```

Changes to the 3D source require rebuilding the scene bundle first. See the [build instructions](SIET/README.md#build-and-test). The included SHA256SUMS.txt records the original V10 package and excludes repository setup files. Keep local account data, reports, credentials and build outputs out of version control.

## Project resources

- [Feature guide](SIET/docs/V10-features.md)
- [QA results and limitations](SIET/docs/V10-QA.md)
- [Printable landmark cards](SIET/docs/SIET-QR-Sheet.html)
- [Entrance survey worksheet](SIET/docs/field-survey.csv)
- [Android Studio source](SIET/android/)

All 30 mapped approaches are estimates. Floor diagrams must be supplied or drawn for each building. The native wrapper is unbuilt, and verification on campus is pending. A desktop GPS replay failed in an extended WebGL run and passed in focused reruns. See the QA report before field testing.
