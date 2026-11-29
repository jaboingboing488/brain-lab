# Change records

## How changes are approved

| Type | Examples | Approval |
|---|---|---|
| Standard | Wording, a new word list, art fixes, with checks passing | The owner says "push" |
| Normal | New features, scoring, rewards | Agreed with the owner first, then "push" |
| Emergency | The app will not load or data is at risk | Owner's yes; record it here the same day |

Database rule changes are published by the owner in the Firebase console and recorded here. Earned stars and prizes must never be re-priced or locked again.

## Log (newest first)

| ID | Date | Type | Change | Checked | Undo |
|---|---|---|---|---|---|
| CHG-010 | 2026-11-29 | Standard | Release r7-3. A device that is not signed in asks on the home screen, so nobody needs the parent area to sign in. Typing survives a redraw, Enter signs in, and an unknown sign-in problem shows its code | `python tests/run_checks.py` | Revert the release commit and push |
| CHG-009 | 2026-11-28 | Standard | The locked database rules can list more than one family account. No change to the site or to the published rules | `python tests/run_checks.py` | Revert the commit |
| CHG-008 | 2026-11-28 | Normal | Release r7-2. Fixes PRB-006 to PRB-012 (offline start, saved practice, kept prizes, two devices, long history, late uploads, speed and 3D memory). Optional family sign-in with locked database rules kept ready. Nightly backup, restore tool and daily health check. No database rule change in this release | `python tests/run_checks.py`, including a new test for each fix; the new tests fail on r7-1 | Revert the release commit and push |
| CHG-007 | 2026-11-28 | Normal | Release r7-1. Lower-paying star formulas, no Thursday extra, daily limits kept. Christmas things, tree and December presents. Seven new rooms, moving things, storage drawer, U.S. map. Birth details removed from files; these records added | All checks passed locally and on GitHub; live files match the repository. Headless Chrome only | Revert the release commit and push |
| CHG-006 | 2026-11-18 | Normal | A separate app was added to this repository and removed the same day. No net change | GitHub checks passed | none needed |
| CHG-005 | 2026-11-12 to 13 | Normal | Releases r6-1 to r6-6: 3D bedroom, avatar follows the closet, prize graphics, patterns, hair | Checks passed | git history |
| CHG-004 | 2026-10-18 to 25 | Normal | Family space with a secret path, merged sync, automatic checks, spaced review, holidays, weekly report script | Checks passed; rules published by the owner | git history |
| CHG-003 | 2026-10-18 | Normal | Spanish, school-only prizes, creature prizes, birthday | | git history |
| CHG-002 | 2026-10-17 | Normal | Spelling, geography, football field progress, bedroom | | git history |
| CHG-001 | 2026-10-16 | Normal | First release | | git history |
