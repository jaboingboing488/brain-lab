# Runbook

## Check
`python tests/run_checks.py` (Python 3, Node 18 or newer, Google Chrome). Browsers run only through `tests/harness.py`, with the database off. A "Synced" label in a test is an alarm.

## Release
1. Checks pass.
2. If any `.js` file changed, bump the version tag in `index.html` and `tests/harness.py`, and the cache name in `sw.js`. A check fails if they differ.
3. Add a line to [changes.md](changes.md).
4. The owner says "push". Push to `main`.
5. Confirm the GitHub checks pass and the published page is the new one.

## Roll back
`git revert <commit>`, run the checks, push. Do not rewrite `main`.

## Recover
- **Page broken:** roll back.
- **Old version keeps showing:** hard refresh (Ctrl+Shift+R); close and reopen the installed app.
- **Not syncing:** check the connection, then open the family link on that device.
- **Profile overwritten:** the history is add-only and safe. Restoring the profile needs a saved copy and the owner's yes.

## Monitor (every 30 days)
Page loads and says Synced; Firebase use is inside the free limits; the weekly email arrived; the GitHub checks are green.

## Calendar
| Date | What happens by itself | What the owner does |
|---|---|---|
| Nov 29, 2026 | Rooms start counting stars | |
| Dec 1 to 24 | Presents appear after Today's Mission | |
| Dec 25 | Presents can be opened | Let him open them after the real ones |
| Jan 1, 2027 | Tree comes down, bonus room opens | |
| Before Dec 1, 2027 | | Add new present gifts (PRB-002) |

## Requests
New wishes go in [../REQUESTS.md](../REQUESTS.md). A school spelling list can be added in the Parent area without a release.
