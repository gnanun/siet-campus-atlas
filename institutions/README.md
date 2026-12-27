# Institution and building guides

[groups.json](groups.json) groups the 28 public map destinations into ten dashboard cards. [catalog.mjs](catalog.mjs) lists the 19 public buildings. Engineering, Polytechnic and MBA share a dashboard card and each has an independent building record. Hostels, quarters, dining and facilities use a subfolder for each building.

Each [building.json](engineering/building.json) links to the outdoor map through a stable placeId. The photos array references outdoor campus photos. Additional indoor photos belong under the building. Keep indoorStatus at coming-soon while the guide is unpublished. The directory opens an informational dialog for each card. The Explore campus shortcut opens the existing outdoor guide.

| Subfolder | Planned content |
| --- | --- |
| floors | Floor plans keyed by stable level ID |
| departments, classrooms, labs, offices | Room numbers, names and floor references |
| entrances | Surveyed door IDs linked to the outdoor paths |
| navigation | Verified routes, stairs, lifts and accessible connections |
| photos, models | Approved building-specific images and models |

Empty folders contain a Git placeholder. They do not imply a surveyed floor, door or accessible route. Adding files alone does not publish a guide. Review data on site, wire it into the floor viewer and test the connection to the outdoor route before enabling any card. Do not commit personal information, sensitive plans or restricted areas to this public repository.
