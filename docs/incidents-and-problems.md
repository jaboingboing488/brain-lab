# Incidents and problems

## Incidents

| ID | Date | What happened | Cause | Fix | Status |
|---|---|---|---|---|---|
| INC-001 | 2026-10-18 | A test page overwrote the saved look, room and spelling list. Practice history was not affected | A test ran with the live database connected | Tests now switch the database off and the page refuses to sync in automated browsers; a check proves it | Cause fixed. Whether the saved look was restored is not recorded |
| INC-002 | 2026-10-17 | A few test sessions were written to the live history | Local test runs reached the database | Same as INC-001 | Cause fixed. Removal of the sessions is not recorded |
| INC-003 | 2026-11-12 to 13 | New 3D changes did not show; the old room appeared | The offline cache served the old script | A version tag on every script, and a check that the tags match | Resolved |
| INC-004 | 2026-11-29 | The first scheduled nightly backup failed. No data was lost or changed | A stored setting the job needs had been changed after its last good run | Setting restored; backup and weekly report run by hand and passed | Resolved |
| INC-005 | 2026-11-29 | A weekly data pull started by hand failed at its save step. No data was lost or changed | It was started together with the backup, which saved first | Run again by itself; it passed | Resolved. On 2026-11-29 the weekly job was changed to start from the newest copy and to fetch before saving. Tested locally; first scheduled run with the change is 2026-12-06 |

## Known problems

| ID | Problem | Effect | Workaround | Planned fix |
|---|---|---|---|---|
| PRB-001 | Dragging and the 3D rooms were tested only with simulated input in headless Chrome | Touch behaviour on a real iPad is unproven | Flat view | Try on each device and record the result |
| PRB-002 | The 24 present gifts repeat in December 2027 | No new presents the second year | none | New gift list before 2027-12-01 |
| PRB-003 | The weekly report adds up session stars without the daily limits | Its star total can be higher than the app's on a big day | Use the app's number | Apply the limits in the report script |
| PRB-004 | Things taken from the drawer can start overlapping | Cosmetic | Move them | Better first placement |
| PRB-005 | Sitting looks simpler in the flat view than in 3D | Cosmetic | 3D view | none planned |
| PRB-006 | After an update, the app does not open offline until it has been loaded online again | High | Open the app online once after each release | Fixed in r7-2 |
| PRB-007 | A session finished offline can stay on that device only | High | Keep the app open until it says Synced | Fixed in r7-2 |
| PRB-008 | A mastery prize can lock again after a later wrong test answer | High | Pass the test again | Fixed in r7-2 |
| PRB-009 | Two open devices with different surprises, creatures or lists can keep rewriting the profile | High | Close the app on one device | Fixed in r7-2 |
| PRB-010 | A new device loads only the newest 3,000 sessions | Medium, later | none needed yet | Fixed in r7-2 |
| PRB-011 | A session uploaded more than 7 days late can take up to 30 days to reach other devices | Medium | none | Fixed in r7-2: whole history read once a day |
| PRB-012 | The closet is slow with a long history; the 3D room slowly uses more graphics memory | Medium | Reload the page | Fixed in r7-2 |
| PRB-013 | A session deleted in the database console can come back from a device that still holds it | Low | Clear that device's saved data, or mark the session place TEST before deleting | none planned |
| PRB-014 | The whole history is read once a day on each device; very long histories use more of the free daily reads | Low, years away | none needed | Review if sessions pass 10,000 |
| PRB-015 | The locked database rules had not been run in a rules simulator | Sync could stop if published wrongly | Publish only after the runbook steps; roll back by publishing `firestore.rules` | Tested 2026-11-29 in the local Firebase emulator with made-up records: 34 cases for the locked rules and 5 for the rollback rules passed |
| PRB-016 | Family sign-in fails with a general error: the page sends no referrer, and the web key's allowed websites did not include the bare site address | Nobody can sign in | Sync still works without sign-in | Fixed 2026-11-29: address added to the key; the owner signed in. The app shows the error code from r7-3 |
| PRB-017 | A phone that had never opened the family link showed no email or password boxes, only a PIN and a box for the link | A parent cannot sign in on a new phone | Paste the family link | Fixed in r7-6: sign-in loads without the link, and the PIN is gone |
