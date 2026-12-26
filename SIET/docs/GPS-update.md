# SIET Campus Atlas V9 GPS update

This patch starts from the V9 Complete archive. The files in docs/evidence and the 60-case V9 report are historical. Current GPS test logs are in docs/gps-evidence.

## What changed

The original page told the visitor to select a manual start if the browser denied location. Even with permission granted, the app discarded fixes if it could not safely connect them to a mapped route. In the original standalone file, Chromium returned “Location denied · select a start” after a forced denial. With permission granted, an in-campus test point at local coordinates (520, 320) with reported accuracy of 5 m gave “Too far from road” and no location control.

The visitor page now keeps a display position separate from the route origin. A fresh on-campus point can appear over a building on the aerial view and on the 2D map. The 2D halo scales with reported accuracy, subject to a minimum visible size. The marker colour distinguishes a position with accuracy up to 25 m from an approximate estimate over 25 m and up to 100 m. The 100 m display limit is a design choice for the campus scale. A more uncertain reading cannot locate a particular building reliably. Only a fresh fix with accuracy of 25 m or better near a reachable route can start live directions. The position is never shifted to a fabricated location. Device estimates can drift across the boundary or into a building. This is not indoor positioning.

The GPS control is first in the map toolbar. Retry GPS requests a new watch, preserves the destination and lets the visitor decide when to start. Switching to a manual origin, turning GPS off or a permission denial releases the watch. The app has English and Kannada guidance for local files, OS and site permission, page policy, insecure origins, signal loss and timeouts. The browser and device retain control of access. The viewer does not send GPS coordinates to the campus server.

## Reproduction and checks

Run the commands below from the SIET directory with Node.js 24, Python 3, Python Playwright and a compatible Chromium executable. Set CHROME to its path. Local launcher tests require port 8765 to be free.

    node standalone.mjs index.html
    python tests/permissions.py index.html
    python tests/local-gps.py index.html
    python tests/gps-switch.py index.html
    python tests/recovery.py index.html
    python tests/location.py

The full regression script is tests/full.sh. The application bundle includes built assets. For a renderer rebuild, install the locked dependencies in src first. The local visitor launchers are separate from the full Node application.

| Test | Expected result | Actual result | Status |
|---|---|---|---|
| GPS-01 | Distinguish denied permission and offer a retry | Local-file cases in Android and Windows browser profiles showed device-specific help and Kannada text. Granting permission and retrying restored the marker. | Pass |
| GPS-02 | Handle secure and blocked origins | HTTPS fixture and localhost recovered after a grant. Untrusted HTTP and a restrictive Permissions-Policy showed distinct guidance. Manual routing stayed available. | Pass |
| GPS-03 | Show a point that cannot start navigation | A simulated 5 m in-building fix drew a blue centre pixel in 2D. The route stayed unavailable. A 78 m point drew an amber marker, a 150 m point hid it, and a usable road fix restored Start. | Pass |
| GPS-04 | Show the position over the 3D model | The projected aerial marker was centred within three CSS pixels. An approximate fix changed the marker and Stop removed it. | Pass |
| GPS-05 | Release old watches and recover | Late callbacks, watch ID zero, stale fixes, revocation and back/forward-cache resume exercised. Both mobile and desktop viewports returned from manual to live 10 times each. | Pass |
| GPS-06 | Preserve guidance | Scripted reroute, all 30 door arrivals, vehicle parking transition and final walk succeeded. | Pass |
| GPS-07 | Keep local files private | Python and Node launchers each served the exact HTML on loopback, returned 404 for a script path, and passed denial, grant, route, and stop checks. | Pass |
| GPS-08 | Preserve campus navigation | 756 ordered pairs per mode across five modes, 54 browser journeys from the two gates and 50 alternatives exercised. | Pass |
| GPS-09 | Verify hardware and user settings | Android phone, Windows launch, file handler, system permission prompt, radio reception, real campus position and indoor accuracy remain unverified. | Field test |

## Limits and diagnostics

Chromium 158 on Linux used simulated coordinates and automation-controlled permissions. Device profiles varied the browser identification and viewport. The HTTPS and blocked-origin tests used intercepted documents. The local launchers were also exercised over real loopback HTTP. No public site was published. A blocked browser permission cannot be reset in JavaScript. A permanent block needs a change to device or browser settings.

The reporting test initially attempted to navigate before its temporary server accepted requests. It now waits for the server to listen and passed on replay. Expected diagnostics include deliberately disabled WebGL in fallback tests, a 401 from a rejected sign-in, blocked test requests, and 404 for a deliberately refused local script. The map context test used fixture tiles. No live tile provider, college identity or physical GPS was tested.

The first 1400-pixel WebGL integration run timed out waiting for the route button during a position change. The exact cause of that first timeout was not captured. The replay logged the permission workflow and asserted both the GPS status and the route button. It recorded a transient unavailable state during a simulator update, followed by a fresh ±5 m position on each screen size. The 390- and 1400-pixel GPS runs then passed rerouting and arrival. The separate switching test also passed 20 cycles. These results do not measure how long a physical phone will need for a fix.
