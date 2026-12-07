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
| CHG-015 | 2026-12-06 | Normal | Release r7-7. A device that has signed in opens the Parent area without asking for the password again, until Sign out; also with no connection. The home card and the closet show a 3D portrait; the Flat view button is removed (the flat room remains for browsers without 3D). Grammar and punctuation fixes: a wrong "she" in the Parent area, three spelling-lesson explanations, "1 star" wording, dates | `python tests/run_checks.py` | Revert the release commit and push |
| CHG-016 | 2026-12-06 | Normal | Release r7-8, stage 1 of matching the two labs. The Math screen opens with a banner of sessions, today and stars, then the review card, then the Practice Exam. The Geography screen follows the same order (banner, review, Capitals Test, home state, Learn, Play, map). Spanish game names are in Spanish (the Spanish Test keeps its name); the weekly report uses the same names |
| CHG-017 | Released 2026-12-07 | Normal | Release r7-9, stage 2: levels and refreshers. Level 2 opens in each subject when 60% of Level 1 is passed on the subject's own test (Grade 6 spelling lessons, six more Spanish lessons, State Abbreviations and Which Region in Geography, twelve Pro Rules in football, five Grade 6 math skills). A pass is never taken back. Mastered items now come back in the spaced review after 2 weeks, 1 month and then every 3 months; a miss puts the item back on the short schedule. Graphics: the Christmas tree has ragged tiers, needle sprigs and a pot with a gold band; the Santa and elf hats are each one smooth shape. His figure now has hands with fingers and the same soft cloth look as the other lab's figure; the prize book shows a progress bar for all prizes, closet prizes and room prizes (no prize moved or re-priced). The device voice is now the most natural one the device has |
| CHG-018 | Released 2026-12-07 | Normal | Release r7-10: his figure is rebuilt as one seamless body. Torso, neck, arms, hands with fingers, legs and shoes are blended smooth shapes with no visible joints, colours painted per vertex, and the closet shirt artwork now follows the body surface. The jagged hairline is fixed (it is cut per pixel). Artwork textures are drawn at full size, so shirts and faces are sharper |
| CHG-014 | 2026-12-02 | Normal | Release r7-6. The parent PIN is removed; the Parent area opens with the family email and password. A device with no family link can sign in: the account carries the family connection, saved to it by a device that already syncs. No database rule change | `python tests/run_checks.py`, including a new test for a device with no link; screenshot with the database off | Revert the release commit and push |
| CHG-013 | 2026-11-30 | Normal | Release r7-5. Calendar: one colored dot per subject, a legend underneath, a day opens when tapped. Math, spelling, Spanish and geography each open with their test; the spelling test is now called Spelling Practice Exam. The second (tile) map left the Geography screen. Map states are gray, purple or green with white letters | `python tests/run_checks.py`, screenshots with made-up data | Revert the release commit and push |
| CHG-012 | 2026-11-29 | Normal | Database rules: only the family space is in use. Published by the owner in the console; the rule files here match | Local emulator, 52 cases; read-only check of the live database | Publish the previous rules file |
| CHG-011 | 2026-11-29 | Standard | Release r7-4. Sign-in is in the Parent area only; the home screen box from r7-3 is removed, at the owner's request. Typing, Enter and the error code stay | `python tests/run_checks.py` | Revert the release commit and push |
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
