# SIET Campus Atlas V1

[Code audit and test coverage](docs/audit.md)

[Open the live campus map](https://gnanun.github.io/siet-campus-atlas/) · [SIET-V1.html](html/SIET-V1.html) · [Source ZIP](https://github.com/gnanun/siet-campus-atlas/archive/refs/heads/main.zip) · [Build and deployment checks](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml)

The first dashboard visit in each tab shows a skippable ten-second welcome. Use **Explore campus → More → My campus** for personal shortcuts. Open **More → Map tools** for the planner, GPS coach and offline downloads.

Choose **Explore campus** on the Shridevi Group of Institutions dashboard. Choose a destination, then use live location or select a start such as Engineering Entrance. Use **More → Tools** for the tour, saved trips and Floor studio. All ten directory cards open previews. Their indoor guides are still in preparation.

Open the HTTPS site for phone GPS and offline installation. For a portable copy, choose **Download raw file** on GitHub and open the HTML in a browser. The page includes the 2D and 3D campus, 28 destinations and 23 photos. Shared reports and staff administration require the [optional server](docs/operations.md).

## Performance and offline use

The Pages build uses the same campus data and application code as the self-contained HTML. It loads photos, the flyover and the 3D engine separately. On phones and data-saving connections the plan opens in 2D. Tap the **2D** view button to load 3D. The single-file download keeps the map, photos, video and 3D engine embedded.

The 2D map is cached first. For a trip without connectivity, open **Campus workspace → System health → Save 3D and photos offline** and wait for all 25 media files. On ordinary connections the site also starts saving media after 45 seconds if still visible. Lite mode, data saving and 2G skip the automatic media download. Each asset has a content-based URL so unchanged downloads can be reused between releases.

To reproduce the bounded HTTPS burst test after building, run `node scripts/pages.mjs`, then `python tests/performance/burst.py` with Python 3.12, aiohttp, OpenSSL and a file descriptor limit of at least 4096. It runs only on loopback, with a disposable TLS certificate. The first visit measures the initial page and four installation files. Reload measures the HTML and the worker check. Times are in milliseconds from the common start. The latency target is 2 seconds for the main page and 5 seconds for the full sequence at the 95th percentile, with zero failed transfers. Browser execution, the intro, optional media and public network capacity are separate measurements.

## Where to work

| Folder | Contents |
| --- | --- |
| [explore-campus](explore-campus/) | The visitor map, controls, route planning, GPS, indoor tools, campus images and geometry |
| [frontend](frontend/) | Welcome screen, dashboard, shared components, translations, PWA and admin interface |
| [institutions](institutions/) | Dashboard groups and 19 building records with folders for future floor guides |
| [assets](assets/) | Original Shridevi logo, branded icons and generated browser bundles |
| [backend](backend/) and [database](database/) | Node API, account management, authentication, static file routes and SQLite schema |
| [android](android/) | Android WebView wrapper and device checklist |
| [config](config/), [scripts](scripts/) and [deploy](deploy/) | Release settings, build tools and deployment files |
| [tests](tests/) and [docs](docs/) | Unit, map, browser and integration checks, field notes and guides |
| [html](html/) | Current portable build |

See the [visitor guide and field limitations](docs/guide.md).

## Build from a checkout or source ZIP

Run these commands from the project root using Node.js 24. Extract the full ZIP first if you downloaded the source archive. Keep `SHA256SUMS.txt` with the extracted files so the builder can verify them without Git. In a Git checkout, stage new files before building so the checksum list includes them.

```sh
npm ci
npm run build
npm run verify
npm test
node scripts/pages.mjs
node tests/integration/publication.mjs
```

Use `npm start` for the optional [local server](http://127.0.0.1:8080/). The [operations guide](docs/operations.md) covers credentials and upgrades. Never commit a database, private reports, keys or credentials to this public repository.

Edit the source folders. The builder generates the bundles, root page, current versioned HTML and checksum list together. Push to main to test and publish. The workflow checks the live page against the tested file after deployment.

## Field limits

All 30 mapped approaches remain estimated. Strict routing requires survey evidence. Wheelchair access and on-site GPS accuracy need field testing. No verified room or evacuation plans are included. See the [survey worksheet](docs/field-survey.csv) and [printable location cards](docs/SIET-QR-Sheet.html).
