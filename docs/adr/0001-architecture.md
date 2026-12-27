# 0001: Architecture

## Context

A single user, on their own computer, with a few hundred steps at most. The code must stay easy
to read and to change.

## Decisions

- _Replaced by [0006](0006-database.md)._ **A JSON file rather than a database.** The volume is tiny, and the file is readable, easy to
  back up and to restore. It carries a `schemaVersion` so that it can be migrated.
- **A small local server rather than browser storage**, which can be cleared and is tied to one
  browser.
- **The plan is saved as a whole**, with a revision number: an outdated tab cannot overwrite newer
  data.
- **The domain lives in `shared/`**, without any dependency on React or on the server.
- _Completed by [0009](0009-links-of-any-kind.md)._ **The model is flat**: places, projects, steps, and two lists of links. Items refer to their
  parent by id, so links between steps work the same within a project and across projects.
- **Two levels only**: projects and steps. A project that outgrows them becomes a place, and its
  steps become projects (`convertToPlace.ts`).
- **Status is computed, never stored**, so it can never be wrong.
- _Completed by [0007](0007-login.md)._ **No login**, because the server only listens on `127.0.0.1`. Opening the app to other devices
  would mean revisiting this.

## Consequences

A deadlock can span both levels: a step of A waiting for a step of B, while B waits for A.
`precedence.ts` puts everything in one graph to refuse any link that would create one.

Version 1 of the format only ever held test data, so there is no migration from it. Version 2 may hold
real data: any later version needs one.
