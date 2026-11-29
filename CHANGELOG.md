# Change log

One entry per release, newest first. Each entry says what changed, why, how it was checked and how to undo it.

## r7-1 (2026-11-28): Christmas, rooms and new scoring

- **Type:** major change, requested by the owner for the holiday season.
- **Changed:** lower-paying star formulas and no Thursday extra; Christmas things, tree and December presents; seven new rooms; moving things; storage drawer; U.S. map. New files `world.js`, `catalog.js`, `usmap.js`; the 3D room is now built one thing at a time.
- **Data:** no database rule change. New values are kept inside the existing room map (`put`, `look`, `trim`, `gifts`).
- **Checked:** `python tests/run_checks.py` passed, including room, drag (flat and 3D) and phone-width checks, in headless Chrome with the cloud off. Not yet checked on a physical iPad or touch screen.
- **Undo:** revert this release's commits. Saved places are ignored by the older version.

## r6-1 to r6-6 (October to November 2026)

3D bedroom, avatar follows the closet, prize graphics, patterns, hair. See the git history.
