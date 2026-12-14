# URBAN GREENING PROJECT
## Urban Greening Management Portal
VTU · Community Project / Societal Project (1BCP308) · 2025 Scheme · Semester III · CSE

A single-browser academic prototype for Bidar, Karnataka. All seeded locations, coordinates, volunteers and records are simulated. No actual field survey, plantation or environmental improvement is claimed.

## Run on Windows using VS Code
1. Extract the ZIP into a normal folder (not inside the compressed archive).
2. Open the `urban-greening` folder in VS Code using File > Open Folder.
3. Install the Live Server extension if it is not installed.
4. Right-click `index.html` and choose Open with Live Server (or click Go Live).
5. Open the address displayed by Live Server, typically `http://127.0.0.1:5500/index.html`.
6. Keep the same browser profile, host and port to retain LocalStorage data. Leave Live Server running during the demo.

No npm install, Node.js, database, API keys or paid service is required for the application. Alternatively, if Python is already installed, run `python -m http.server 5500` in the project folder and open `http://localhost:5500`. Do not switch between localhost and 127.0.0.1 if you want to retain the same storage. Direct file opening may work but browser storage behavior varies; use a local server.

## Folder structure
```
urban-greening/
  index.html           All six navigation sections and forms
  css/style.css        Responsive visual design
  js/store.js          Sample data, validation, LocalStorage, CRUD
  js/app.js            Navigation, UI rendering, event handling, Leaflet
  tests/store.test.js  Optional automated data-layer tests
  tests/browser_test.py Optional browser test
  tests/results.txt    Actual data-layer test output
  README.md            This guide
```

## Modules
- Dashboard: counts all tree records, separate park/garden/potential plantation records, healthy trees, trees needing maintenance, adopted trees and all reported issues. Dead trees are included in total trees but not the healthy or maintenance count.
- Green Space Map: Leaflet with OpenStreetMap tiles, colored circle markers and information popups. Click the map to populate coordinates for a new park, garden or potential plantation location. Register individual trees through Tree Records. The location list is always available; manual coordinates work offline. Trees without coordinates appear in the list but not as markers.
- Tree Records: add, edit, delete, search and filter. IDs are automatic and never reused before reset. Deleting a tree also removes its nested adoption and derived map marker.
- Adopt a Tree: add or cancel a volunteer adoption; duplicate adoptions and new adoptions of dead trees are rejected. Existing adoptions remain recorded if a tree later becomes dead, until explicitly cancelled. Dates cannot precede plantation.
- Report Issues: create reports and change their status through the dropdown. All reports start Pending. No government forwarding.
- About Project: academic details, intended benefits, SDGs 11/13/15 and reset. Reset requires confirmation and discards all local changes.

## Demo data
10 trees (7 healthy, 2 need maintenance, 1 dead), 4 green spaces, 3 adoptions and 5 issues. The sample data is defined in `seed()` in `js/store.js`. New records are marked user-entered/unverified. Edits to sample records retain the sample label.

## Basic functional testing checklist
| Test | Expected result |
|---|---|
| Open first time | Dashboard 10 / 4 / 7 / 2 / 3 / 5 |
| Navigate all six tabs | Correct section visible |
| Add tree with valid inputs | New unique ID; tree count increases |
| Submit blank or whitespace species | Rejected |
| Enter one coordinate only | Rejected |
| Edit health | Counts recalculate |
| Search species and filter health | Matching rows only; empty message when none |
| Adopt available tree | Adopted status and count increase |
| Attempt duplicate adoption | Unavailable in UI; rejected in data layer |
| Cancel adoption | Available again (unless dead) |
| Delete adopted tree, confirm | Tree, marker and adoption removed |
| Delete tree, cancel confirmation | Record unchanged |
| Open map online | Bidar map, colored markers and popups |
| Click map and add green space | Coordinates populated; new marker and list row |
| Block internet and reload locally | Core modules and location list still work; map fallback appears |
| Submit issue | Unique report ID, Pending status |
| Change status | New status persists |
| Refresh / reopen same origin | Data remains |
| Reset, confirm | Original dataset restored |
| Resize to mobile | Navigation wraps, forms stack, tables scroll |
| Inspect browser console | No uncaught app errors; blocked CDN/tile requests may log network errors |

## Verification performed
`node --check js/store.js` and `node --check js/app.js` passed. Seven Node data-layer tests passed; actual output is in tests/results.txt. The browser automation was attempted but Chromium's environment policy blocked navigation to localhost and local files, so browser interaction, responsive layout and live map behavior have not been verified end to end. Use the checklist above on your laptop. Optional browser test: install Python Playwright (`pip install playwright`, `python -m playwright install chromium`) and run `python tests/browser_test.py`. It intentionally blocks external HTTPS to test fallback. To test online maps, use the manual checklist. No test tools are required for normal use.

## Known limitations
LocalStorage is tied to browser profile and origin; clearing site data removes records. It is not secure or shared storage and is unsuitable for production. Do not enter sensitive personal details. No automatic geocoding, verified coordinates, accounts, server, government integration or measured environmental results. Internet access is needed for the Leaflet CDN and map tiles; the rest of the application uses local files. If the CDN fails, manual coordinates and the list work. Refresh after restoring connectivity to retry the map. The app expects the local server to remain accessible even when internet is disconnected. Sample dates are fixed in 2026. No third-party integration other than Leaflet/OpenStreetMap.
