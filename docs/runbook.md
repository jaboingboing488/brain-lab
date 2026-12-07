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

## Backup and restore
The private data repository makes a full copy every night and stops, keeping the good copy, if sessions go missing. To restore, download its `backups` folder and run `node tools/restore.js <family key> <folder>`. That only reports; add `--apply` to add missing sessions, and `--profile --apply` to put back the look, rooms and lists. Writing to the live database needs the owner's yes.

## Health check
Once a day: the published site must match the repository (this repo) and the backup and weekly report must be fresh (data repository). GitHub e-mails the owner when either fails. After a release, a failure that clears on the next run was only publishing delay.

## Turn on family sign-in (once, in this order)
Skipping a step stops syncing on that device or job until it is done. Practice is kept on the device meanwhile.
1. Firebase console > Authentication: enable **Email/Password**. Add a user for each adult who needs access, each with a long password used nowhere else. Copy each **User UID**.
2. Google Cloud console > Credentials > the web API key. Under allowed websites, include `https://jaboingboing488.github.io` (the page sends no referrer, so only the bare address is checked) and `https://jaboingboing488.github.io/*` (the data jobs). For password reset links, also `https://brain-lab-b0e8c.firebaseapp.com/*`. If APIs are restricted, allow **Identity Toolkit API** and **Token Service API**.
3. On a device that already syncs, tap **Parent**, type the email and password, and tap **Sign in**. Settings then says the account can connect new devices. On any other phone or computer, tap **Parent** and sign in with the same account; nothing else is needed. A device stays signed in, and its Parent area opens without a password until **Sign out**. The first sign-in needs an internet connection.
4. In the data repository, use **New repository secret** to add `FAMILY_EMAIL` and `FAMILY_PASSWORD` (leave `FAMILY_KEY` as it is), then run both jobs by hand and see them pass.
5. `python tools/make-signin-rules.py <User UID> [<User UID> ...]`, naming every account that should have access. Paste the file it names into Firestore > Rules. Try a read in the Rules Playground, then **Publish**.
6. Check that every device says **Synced**, and run both jobs again.

To remove one adult's access, run step 5 again without that UID and publish. To turn sign-in off, publish the open rules (`firestore.rules` with the family key) again. Nothing else needs to change.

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
