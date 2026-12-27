# SIET Campus Atlas V10 · Feature guide

The numbers refer to the original 100-item list. The requested subset covers 62 items. Some extend working V9 tools. A row describes the available scope, not a certification that a feature was field-tested. See V10-QA.md for measured results.

**Local** works within one HTML file. **Device** needs permission, a supported browser or a physical sensor. **Online** uses an optional external service. **Server** requires the Node project in this ZIP. **Prototype** marks limited behaviour. **Source** identifies an unbuilt project.

| ID | Feature | Where to find it and what it does | Scope |
|---|---|---|---|
| 02 | Entrance arches and fountain | Both 3D gateways have new pier inlays and lamp details. Fountain coping has individual alternating pieces. Visual estimates only. | Local |
| 03 | Satellite imagery | Tools → Map & language → Satellite requests a fixed campus tile grid from Esri and overlays the 2D plan. Confirm provider attribution and permission for a public deployment. | Online |
| 06 | Street-level exploration | Walk in the local 3D model or use Ground preview to scrub and play a journey. No panoramic imagery. | Local |
| 07 | Day and night | Day, night and device-time lighting adjust the sky, fog, sunlight and 2D brightness. | Local |
| 08 | Weather effects | Load a current campus reading from Open-Meteo on demand. Precipitation, cloudy or sunny overlays use the latest response. Refresh manually. | Online |
| 10 | AR bearing | Camera guide overlays entrance distance and a compass arrow. With no heading sensor it gives a numeric bearing. Direct bearing ignores walls. | Device prototype |
| 11 | GPS smoothing | Optional filtering only for small, consecutive changes with usable path connections. It cannot improve hardware accuracy. | Device |
| 14 | Turn guidance | Live turns, voice, landmarks and parking handoff. Use manual controls for missed parking or arrival. | Device |
| 15 | Automatic rerouting | Preserves the two-reading off-route check and driving-to-walking transition. Server revisions interrupt obsolete guidance. | Device |
| 16 | Route comparison | Shows the shortest choice and the fastest estimate among the returned alternatives. Ties favour the first. No traffic data. | Local |
| 20 | Road closures | Admin selects a segment, records a reason and publishes. Visitors check for changes every 20 seconds while online and visible. | Server |
| 21 | Multi-stop navigation | Plan stops chains up to 12 walking legs. Inspect the route diagram and choose Next for each leg. These are manual previews. | Local |
| 23 | Parked vehicle | Parking stores one GPS pin with time and accuracy. Find it in 2D and remove it afterwards. | Device |
| 24 | Offline navigation | Position updates drive the embedded route engine with no tile requests. Device policies still apply. | Device |
| 25 | Location sharing | Share one estimate, or start a temporary live link on a secure server. The link expires in 15 minutes. Use Manage to revoke. | Device / Server |
| 26 | QR positioning | Scan supported QR codes or enter the printed ID. Confirm the location to set a manual start. No automatic indoor tracking. | Device / Local |
| 27 | Landmarks | Turn on landmark names in Map & language. Nearby building and feature centres inform turn descriptions. | Local |
| 33 | Nearby facilities | Rank mapped approaches by direct distance from a fresh fix or chosen place. | Local |
| 34 | Voice search | Ask Atlas → Voice search. Browser speech recognition may need internet access. | Device |
| 35 | Campus assistant | Ask Atlas matches directory terms and shows route estimates where an origin is available. Rule-based, limited to campus data. | Local prototype |
| 36 | Suggestions | Ask Atlas ranks up to six matches as you type. | Local |
| 37 | Favourites | Place & QR → Save. Reopen from Saved places. | Local |
| 38 | Recent destinations | Last ten distinct selections with a Clear history control. | Local |
| 39 | Place information | Gallery, existing reference photos, approach and QR in one place card. | Local |
| 40 | Multilingual search | Directory search includes English, Kannada, Hindi, aliases and approach labels. | Local |
| 41 | Student profile | My day stores a local display name. No student identity verification. | Local |
| 42 | Timetable | Save classes with building, time and weekly repetition. | Local |
| 43 | Next class | Open the building for the next upcoming class in My day. | Local |
| 44 | Exams | Add timed exam entries with venue and title. | Local |
| 48 | Event navigation | Open scheduled events in My day or published event venues on the notice board. | Local / Server |
| 49 | Announcements | Editors publish and archive campus announcements. Standalone entries are private drafts. | Server |
| 50 | Digital notice board | Tools → Notice board shows published posts or local entries. | Local / Server |
| 51 | Lost and found | Public submissions require moderation. Avoid private information. Local records stay on one device. | Local / Server |
| 52 | Hostels | Dedicated directory for hostels, quarters and messes. Local restrictions apply. | Local |
| 54 | Orientation | Engineering and Medical itineraries begin at the corresponding gate. | Local |
| 55 | SOS | Configure a trusted number to open the dialler, or share a prepared message with an optional recent position. Requires user confirmation. No automatic dispatch. | Device |
| 62 | Accessible guidance | Semantic controls, labels, focus rings, status announcements, voice and large text. Screen-reader usability still needs human review. | Device |
| 63 | Haptic cues | Enable turn vibration. Requires the Vibration API. | Device |
| 65 | Hazards | Safety & help saves a local JSON report or submits it to the maintenance queue. | Local / Server |
| 66 | Android source | Android Studio project packages the visitor HTML with the asset loader and runtime permissions. No signed binary. | Source |
| 68 | Offline map | 2D and 3D models, route graph, place data and 23 photos are embedded. Server edition caches core assets after first load. | Local / Server |
| 69 | Map updates | An idle, eligible server client reloads. Users with selected trips receive a reload prompt. Static HTML needs replacement. | Server |
| 70 | Themes | Light and dark interface options, plus existing high contrast. | Local |
| 71 | Languages | English and Kannada navigation plus Hindi place names, key controls and directions. Advanced editor text, some help and secondary tools retain English. | Local, partial |
| 74 | Destination links | Hosted links open the selected destination. Standalone sharing includes an external map link and portable code. | Local / Server |
| 75 | Destination QR | Generate and save a PNG for any destination. Host links only work where the server is reachable. | Local / Server |
| 76 | Map styles | Classic, forest, coast and sand palettes plus the V9 layer switches. | Local |
| 77 | Battery saver | Limits 3D redraw frequency and lowers precision requests on the next GPS watch. Battery savings unmeasured. | Device |
| 79 | Guest session | Hides personal lists and uses temporary in-memory data. Shared browser preferences still persist. | Local |
| 80 | Guided tours | Use the ordered tour stops and interactive Ground preview for each segment. | Local |
| 81 | Admin dashboard | Sign in to manage publications, reports, map revisions, backups and maintenance. | Server |
| 82 | Map editing | Drag approach vertices on the survey canvas. Building and network edits use the existing JSON editor. Floor nodes support dragging. | Server / Local, partial |
| 83 | Building and road updates | Validated changes publish as a revision. Foreground clients poll every 20 seconds. | Server |
| 84 | GPS surveying | Trace or record approach points in the admin editor and export GeoJSON. | Server / Device |
| 85 | Entrance verification | Survey evidence, date, surveyor, permitted modes and closure state. The 30 current approaches remain estimated. | Server |
| 86 | Resolution tracking | Server users can check receipt status from Safety & help on the same device. | Server |
| 87 | Anonymous analytics | Aggregate page opens and navigation starts by destination. No movement history in those counters. | Server |
| 92 | Maintenance | Open, assign, update progress and resolve reports. | Server |
| 93 | Role-based access | Admin controls data, staff and security manage jobs, coordinators manage jobs and notices, HOD and principal publish notices. | Server |
| 95 | Backup and recovery | Daily SQLite snapshots, seven retained, with operator-initiated restore and pre-restore copy. | Server |
| 97 | Multiple campuses | Directory of independent campus deployments. Each needs its own origin, data and storage. Only SIET geography is supplied. No automatic conversion of other campuses. | Server prototype |
| 99 | Digital twin simulation | Compare walking pace and mode, play or scrub progress on a route diagram. No measured pedestrian or traffic simulation. | Local prototype |

## Additional feature · Floor studio

Select one of the 19 mapped building destinations. Level 0 represents the ground floor. Open Edit floor diagram, name a point, choose its type and tap to place it. Move points by dragging. Select two endpoints and link them along an observed corridor. Add a separate stair or lift node at each level it serves and connect matching pairs. Use Find a room and Trace indoor route to see the fewest recorded links. Choose a step in the trace to switch floors.

Excluding stairs only filters recorded stair nodes. It cannot establish wheelchair access. Each building starts empty. No invented indoor layout, door-to-room connection or live floor detection is included. Outdoor directions lead to the selected building. The indoor route requires manually choosing a point in a recorded plan.

Drafts stay in browser storage. Export JSON before clearing data. When running the full server, choose Load campus plan to retrieve a published diagram. An administrator signed in on the same origin can publish it. Local edits made by another browser may require reloading the latest published plan before editing again.
