# Explore Campus

Start with [app.mjs](app.mjs), [layout.html](layout.html) and [styles.css](styles.css). The dashboard embeds this layout at build time. The map remains part of the same portable HTML, so opening Explore campus does not require a second download.

| Path | Edit here for |
| --- | --- |
| components/toolbar.mjs | From, To, Mode, View, More and search interactions |
| maps/outdoor/ | Campus geometry, KML source, 2D drawing and ground preview |
| maps/3d/ | Three.js campus, scenery, weather and animation |
| maps/indoor/ | Floor studio, level selection and indoor tools |
| navigation/ | Graph routing, GPS guidance, field recording and trip state |
| tools/ | Planner, visitor tools, learning and saved activities |
| assets/images/ | Original campus photos referenced by their numeric IDs |

Shared UI, translation, user profile, QR and install code live in [frontend](../frontend/). The [institution catalog](../institutions/) links to the same campus IDs. Keep those IDs stable across map revisions. The [build](../scripts/compile.mjs) checks the catalog against the outdoor dataset and composes the app. Run the commands in the [root guide](../README.md) after editing.
