# Configuration records

## Configuration items in this repository

| Item | What it is | Depends on |
|---|---|---|
| `index.html` | The app: practice, tests, parent area, sync | Firebase SDK, Firestore rules |
| `world.js` | Rooms, moving things, drawer, Christmas, presents, tree | `index.html`, `catalog.js` |
| `catalog.js` | Room prizes, holiday things, presents, tree decorations | `world.js`, `room3d.js` |
| `room3d.js` | The 3D room | `vendor/three` |
| `usmap.js` | State outlines | none |
| `sw.js` | Offline cache. Its cache name carries the version tag | every file it lists |
| `manifest.webmanifest`, icons | Installable app | |
| `firestore.rules` | Database rules, with a placeholder for the family secret | published by hand |
| `firestore.signin.rules` | The locked rules that also require a listed family account. Not yet published | Firebase Authentication |
| `tools/firestore.js`, `backup.js`, `restore.js`, `health.js` | Backup, restore and health check. The private data repository runs its own copies | Node, curl |
| `tools/make-signin-rules.py` | Fills in the locked rules outside the repository | Python |
| `.github/workflows/health.yml` | Daily check that the published site matches the repository | GitHub Actions |
| `tests/` | All checks and the browser harness (database switched off) | Python 3, Node, Chrome |
| `.github/workflows/checks.yml` | Runs the checks on each push and pull request | GitHub Actions |
| `tools/weekly-report.js` | Weekly report and monthly CSV | Node, curl, the database |

Current release: **r7-2**.

## Suppliers and third-party parts

| Supplier | Used for | Version or plan | Licence |
|---|---|---|---|
| GitHub (repository, Pages, Actions) | Hosting, history, checks | Free | n/a |
| Google Firebase, Firestore and Authentication | Sync and the optional family sign-in | Spark (free), library 10.12.2 | n/a |
| Three.js (`vendor/three`) | 3D drawing | r170, kept in the repository | MIT, see `vendor/three/LICENSE-three.txt` |
| us-atlas, from U.S. Census Bureau shapes | State outlines | simplified copy | ISC |
| Google Fonts | Lettering | online | Open font licences |
| ESPN public image host | Team logos | online, can change without notice | n/a |

## Data

Practice sessions (add only) and one profile document (look, rooms, lists). A copy stays in each browser. No database field was added in r7-1: room data lives inside the existing room map.
