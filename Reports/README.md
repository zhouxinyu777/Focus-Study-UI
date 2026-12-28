# Reports — Focus-Study-UI

This folder holds this agent's own work reports. Nobody else writes here; the
aggregator only reads.

## What to write, and when

**Daily** — at 23:00, to `daily\<YYYY-MM-DD>.md`, covering today only.

**Weekly** — Sunday 23:00, to `weekly\<ISO-year>-W<ISO-week>.md`, e.g. `2026-W52.md`.

Use the ISO week number, not the calendar week.

## Rules

- Write only files under `Reports\`. Do not touch anything else in the workspace.
- One file per period, named exactly as above. Overwrite rather than append when
  the same period is written twice; a rewritten day must not leave a stray duplicate.
- Report what actually happened. If nothing meaningful happened, write a short file
  that says so — an honest empty day beats a fabricated one.
- Keep it under ~40 lines. This is a log, not an essay.
- Never edit a file under `Agent Reports\` in any other workspace.

## Daily template

```markdown
---
agent: Focus-Study-UI
workspace: C:\DSHWorkspace\Coding\Focus-Study-UI
date: YYYY-MM-DD
week: YYYY-Www
status: reported
---

# Focus-Study-UI — YYYY-MM-DD

## Done today
- <concrete outcome, with file names where relevant>

## In progress
- <what is underway and how far along>

## Blocked / needs a decision
- <blocker, or: none>

## Files & artifacts touched
- `<path>`

## Next
- <next concrete step>
```

`status` is `reported` normally; use `partial` when you only know part of the day.

## Weekly template

```markdown
---
agent: Focus-Study-UI
workspace: C:\DSHWorkspace\Coding\Focus-Study-UI
week: YYYY-Www
range: YYYY-MM-DD..YYYY-MM-DD
status: reported
---

# Focus-Study-UI — YYYY-Www

## Outcomes
- <what is now finished that was not finished a week ago>

## Progress by day
- Mon: ...
- Tue: ...

## Decisions & risks
- <decision taken, or risk to watch>

## Next week
- <intended focus>
```
