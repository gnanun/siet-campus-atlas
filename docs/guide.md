# SIET Campus Atlas V1

[Open V1](https://gnanun.github.io/siet-campus-atlas/) · [Standalone](../html/SIET-V1.html)

Choose **Explore campus → More → Map tools**. Alt + 0 opens it from the keyboard. Existing tools remain under **Campus workspace**. The first visit keeps the skippable ten-second welcome.

This index describes the features and their limits. See the [test workflow](../.github/workflows/standalone.yml) for automated coverage. Field checks on phones and a campus accessibility survey remain outstanding.

## Dashboard media and mobile navigation

The main card cycles through all 24 photos with a silent six-second flyover of the Engineering model. Swipe, use the arrows or pause playback. The gallery icon opens the full photo viewer. Reduced motion starts paused. Browsers without VP9 video support skip the flyover. Photo-free editions keep only the cover.

The phone map controls reflow based on the available height. A landscape route preview uses a side panel on screens at least 480 pixels wide. The highlights test covers gallery controls, video playback and toolbar hit targets before and after selecting a destination.

## My campus and homepage settings

Open **Explore campus → More → My campus** for personal shortcuts and recent places.

1. Choose a compact, two-column or focused layout.
2. Switch between student, visitor and parent shortcuts.
3. Drag widgets to reorder them or use the layout buttons.
4. Continue exploring recent places and resume eligible trips.
5. Open photo hotspots on the main campus card.
6. See institution card backgrounds move when motion is enabled.
7. Browse the campus photo of the day.
8. Start directions from the dashboard.
9. Preview a destination alongside its controls.
10. Pick a welcome theme.
11. Change welcome duration.
12. Watch a campus construction animation on startup.
13. Customise quick actions for each role.
14. Browse the release timeline.
15. Follow the highlighted dashboard tour.

## 3D and model inspection

16. Recessed window detailing creates depth.
17. Procedural balcony and railing details.
18. Textured masonry changes tone with the rain setting.
19. Wind movement on tree foliage.
20. Textured roads.
21. Patterned paving.
22. Animated fountain reflections.
23. Procedural flower beds in the park.
24. Moving grass.
25. Falling leaves.
26. Animated vehicle indicators.
27. Simulated parking manoeuvres.
28. Walking groups.
29. Smoothed vehicle turns.
30. Contact shadows for moving objects.
31. Animate the separation of floor slabs.
32. Rotate a building in the inspection viewer.
33. Toggle architectural wireframes.
34. Show estimated model dimensions.
35. Camera collision guards near buildings.
36. Set lens focus distance in WebGL.
37. Sequence custom camera shots.
38. Slide between a campus photo and a model view.
39. Run a campus time lapse.
40. Explore sun position and estimated shadows.

These are visual simulations. Geometry, vehicles and crowds do not represent live conditions. Effects depend on WebGL, power and motion settings. Floor slabs use existing building records.

## Walks and routes

41. Drag or release a point near a connected path to add a waypoint.
42. Prefer wider surfaces.
43. Penalise estimated road crossings.
44. Prefer segments near landmarks.
45. Generate walking loops.
46. Plan a distance challenge.
47. Optimise a return circuit for two to nine distinct stops.
48. Search for a loop within a walking time budget.
49. Compare the proportion shared with another path.
50. Highlight differing route sections.
51. Measure straight-line distance between two points.
52. See nearby landmarks at turns.
53. Review turn count and route complexity.
54. Compare walking distances between mapped doors.
55. Rank the two campus gates by walking distance to a destination.
56. Preview the destination approach.
57. Request a return walk to parking on arrival.
58. Tick off stops on an itinerary.
59. Record and replay a route animation.
60. Share a multi-stop link made from place IDs.

Road width and crossing preferences use map geometry. Gates, approaches, travel times and walking connections are estimates. Check on site for steps, kerbs and other barriers. No new accessible route has been certified.

## GPS coach

61. Recommendations based on the current signal.
62. Optional extra location requests after weak readings.
63. Detect possible drift.
64. Review consistency between location readings.
65. Resume outdoor guidance when a usable signal returns.
66. Choose a known landmark to correct the starting point.
67. Follow the location and compass checklist.
68. Review uncertainty over time.
69. Export a summary without coordinates.
70. Set the threshold for weak-signal alerts.
71. Change the playback speed of the session readings.
72. Practise six GPS failure scenarios.
73. Switch between manual and live starts while keeping the destination.
74. View deviations on the map.
75. Review readiness before navigating.

Open the HTTPS site for phone location. Browser permissions and the operating system determine availability and sampling. The coach cannot locate rooms inside buildings.

## Floor workshop

76. Select several rooms together.
77. Group rooms.
78. Mirror a floor.
79. Rotate a floor.
80. Number rooms by wing.
81. Choose room shapes.
82. Drag furniture or add it with a button.
83. Suggest door positions.
84. Find a corridor centreline.
85. Compare stair positions across floors.
86. Overlay another floor.
87. Inspect a draft route between points.
88. Review the connectivity matrix.
89. Export SVG.
90. Highlight changes against a saved revision.

Drafts and generated layouts are for editing and review. Replace sample geometry with surveyed plans before using it for directions. Export your work to keep a separate backup.

## Device, language and recovery

91. Open 2D essentials, the 2D gallery, the model without the gallery or the full build.
92. Adjust graphics automatically using available device and data-saving hints.
93. Choose a self-contained download by asset set.
94. Inspect and remove this edition’s offline cache.
95. Recover from rendering errors in 2D and retry a failed standalone startup once in 2D.
96. Restore an unfinished named trip in the same tab for up to one hour. GPS requires a fresh fix. Guest sessions are excluded.
97. Use workspace shortcuts, Tab, F6, canvas arrow keys and Enter. See **Keyboard controls**.
98. Use Kannada and Hindi for map tool labels, search, guidance and status messages. Names, imported content and some generated text may keep their original language.
99. Check dashboard geometry and compare screenshots before and after opening homepage settings at four widths.
100. Use **Offline & recovery** to open or download the current public release.

## Verification

Use Node 24, Python with Playwright and Pillow, and Chrome. Run `npm ci`, `node scripts/sync.mjs`, `node scripts/pages.mjs`, `node tests/unit/atlas.mjs` and `python tests/browser/atlas.py index.html` with CHROME set to the browser executable. The full workflow also tests existing features, server integration and WebGL. The deployment job compares live HTML bytes with the build and verifies the standalone download.
