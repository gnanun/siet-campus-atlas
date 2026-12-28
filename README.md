# SIET Campus Atlas V17

[Open the live campus map](https://gnanun.github.io/siet-campus-atlas/) · [SIET-V17.html](html/SIET-V17.html) · [Earlier editions](html/) · [Source ZIP](https://github.com/gnanun/siet-campus-atlas/archive/refs/heads/main.zip) · [Build and deployment checks](https://github.com/gnanun/siet-campus-atlas/actions/workflows/standalone.yml)

The first dashboard visit in each tab shows a skippable ten-second welcome. Open **More → Campus workspace** for the V17 tools.

Choose **Explore campus** on the Shridevi Group of Institutions dashboard. Choose a destination, then use live location or select a start such as Engineering Entrance. Use **More → Tools** for the tour, saved trips and Floor studio. All ten directory cards open previews. Their indoor guides are still in preparation.

Open the HTTPS site for phone GPS and offline installation. For a portable copy, choose **Download raw file** on GitHub and open the HTML in a browser. The page includes the 2D and 3D campus, 28 destinations and 23 photos. Shared reports and staff administration require the [optional server](docs/operations.md).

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
| [html](html/) | Current and previous portable builds |

See [V17 features and limits](docs/V17.md), [V16 tools](docs/V16.md), [V15 improvements](docs/V15.md), [V14 migration and QA](docs/V14.md), [V13](docs/V13.md), [V12](docs/V12.md), [V11](docs/V11.md) and [V10](docs/V10-features.md). Older documents can refer to paths from those releases.

## Build from Git

Use Node.js 24 and Git from the repository root. Stage any new source files before building so the checksum list includes them.

```sh
npm ci
npm run build
npm run verify
npm test
node scripts/pages.mjs
node tests/integration/v14.mjs
```

Use `npm start` for the optional [local server](http://127.0.0.1:8080/). The [operations guide](docs/operations.md) covers credentials and upgrades. Never commit a database, private reports, keys or credentials to this public repository.

Edit the source folders. The builder generates the bundles, root page, current versioned HTML and checksum list together. Push to main to test and publish. The workflow checks the live page against the tested file after deployment.

## Field limits

All 30 mapped approaches remain estimated. Strict routing requires survey evidence. Wheelchair access and on-site GPS accuracy need field testing. No verified room or evacuation plans are included. See the [survey worksheet](docs/field-survey.csv) and [printable location cards](docs/SIET-QR-Sheet.html).
