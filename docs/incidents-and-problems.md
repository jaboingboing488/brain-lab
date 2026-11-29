# Incidents and problems

## Incidents

| ID | Date | What happened | Cause | Fix | Status |
|---|---|---|---|---|---|
| INC-001 | 2026-10-18 | A test page overwrote the saved look, room and spelling list. Practice history was not affected | A test ran with the live database connected | Tests now switch the database off and the page refuses to sync in automated browsers; a check proves it | Cause fixed. Whether the saved look was restored is not recorded |
| INC-002 | 2026-10-17 | A few test sessions were written to the live history | Local test runs reached the database | Same as INC-001 | Cause fixed. Removal of the sessions is not recorded |
| INC-003 | 2026-11-12 to 13 | New 3D changes did not show; the old room appeared | The offline cache served the old script | A version tag on every script, and a check that the tags match | Resolved |

## Known problems

| ID | Problem | Effect | Workaround | Planned fix |
|---|---|---|---|---|
| PRB-001 | Dragging and the 3D rooms were tested only with simulated input in headless Chrome | Touch behaviour on a real iPad is unproven | Flat view | Try on each device and record the result |
| PRB-002 | The 24 present gifts repeat in December 2027 | No new presents the second year | none | New gift list before 2027-12-01 |
| PRB-003 | The weekly report adds up session stars without the daily limits | Its star total can be higher than the app's on a big day | Use the app's number | Apply the limits in the report script |
| PRB-004 | Things taken from the drawer can start overlapping | Cosmetic | Move them | Better first placement |
| PRB-005 | Sitting looks simpler in the flat view than in 3D | Cosmetic | 3D view | none planned |
