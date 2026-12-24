# Milestone 1: foundations

December 2026. From an empty folder to a complete local app. This is the record of what was asked and done.
Later documents and decisions prevail over it.

## What was done

1. **A map of projects** linked by arrows, with steps, estimated and paid amounts, and a local server with
   a JSON file.
2. **Going inside a project**: each one has its own map of linked steps, instead of a list.
3. **Free places**, and "Turn into a place" for a project that outgrows its two levels.
4. **Editing on the cards.** The side panel was removed. The "+" on a card adds the next one, already linked,
   or links it to another by dragging.
5. **Links between steps of different projects**, for utilities that cross them. Deadlocks are refused.
6. **A full redesign**, after a review that found the app bland, cramped and unclear:
   - cards with more air and hierarchy, a color per place, a tinted background, the Instrument Sans font;
   - our own menus instead of native drop-downs, actions in a "⋯" menu, a centered trash button on links;
   - projects opening as a sheet over the blurred map, so that one always knows where one is;
   - the place asked at creation, and no longer shown as a control on the card;
   - fields that refuse the typing suggestions of Safari;
   - due dates, durations, the forecast of delays and the Timeline.
     The way links are drawn and the button that tidies up the map were liked: do not lose them.
7. **The To do view, Undo instead of confirmations, and the address** reflecting what is shown.
8. **Lighter cards**: the preview of the steps was replaced by a line of progress.
9. **Blocked steps** can no longer be done: see [ADR 0004](../adr/0004-blocked-steps.md).
10. **Our own arrows**, which always end straight (`src/features/map/arrow.ts`).

## Tried and abandoned

Do not bring these back without a new reason.

| Idea                                          | Why it went                                                |
| --------------------------------------------- | ---------------------------------------------------------- |
| Side panel to edit or to list what is blocked | Far from the card.                                         |
| Steps as a list                               | No order or dependencies visible.                          |
| Two fixed places                              | Could not hold a project turned into a place.              |
| Links between projects only                   | Forces a whole project to wait when a single step matters. |
| Native drop-downs                             | Ugly, and they do not match the rest.                      |
| Place selector on the card                    | Never needed after creation.                               |
| Project on its own page                       | One loses where one is.                                    |
| Confirmation dialogs                          | Replaced by Undo.                                          |
| Preview of the steps on the card              | Little use, ugly when empty.                               |
| React Flow's default arrows                   | Look broken when the curve arrives at an angle.            |

## Known limits

Noticed while building, and material for later.

- **Reopening finished work changes nothing after it.** If a step goes back from done to to do, or a
  link is added towards finished work, what follows keeps its status, even done.
- **A project can read "Blocked" while one of its steps is in progress.** The rule on blocked steps lets
  it start early when the project before it has started, but `projectStatus` checks blockers first.
- **A project without steps is never done**, so whatever waits for it stays blocked until it has steps.
- **In the tab of a place, links with projects of other places are not drawn.** They still count, so a
  project can read "Blocked" with nothing on screen saying why. "All places" shows them.
- **A project's card says that it is blocked, not by what.** Only the status menu of a step does.
- **Turning a project into a place** drops its due date, since places have none, and its links if it had
  no steps. There is no way back apart from Undo.
- _Solved in [milestone 2](2-online.md)._ **Undo** covers deletions, removed links and conversions only, one level, for 10 seconds or until the
  next change. Tidying up and moving cards cannot be undone.
- **The timeline is read-only**: bars cannot be dragged, and links are not drawn on it.
- **Two links arriving at the same card** from the same side merge just before their tip.
- **Not tested in Safari**, where the typing suggestions came from. The rest was
  checked in Chromium, at 1440×900 and 1180×720.
- **Not designed for phones**, and there is no dark mode.
- _Solved in [milestone 2](2-online.md)._ **No migration code exists yet.** The next change of data format has to introduce it: see
  [architecture.md](../architecture.md#changing-the-data-format).
