# Product

What the app does today, and the rules it follows. Update it with every change of behavior.

## Vocabulary

| Word        | Meaning                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------ |
| **Place**   | Where works happen: House, Land, and any other. Has a title, a color and notes.            |
| **Project** | A set of steps in a place. Has a title, notes and an optional due date.                    |
| **Step**    | A piece of work. Has a title, notes, a status, two amounts, a due date and a duration.     |
| **Link**    | "This must be finished before that starts", between projects, steps, or one and the other. |
| **Blocker** | What comes first in a link. It is _pending_ until it is done.                              |

## Moving around

- Three views of the same plan: **Map**, **Timeline**, **To do**.
- Tabs filter any view by place, or show **All places**. The planned and paid totals, with the number
  of steps without a price, follow the tab.
- Opening a project shows it on top of the current view. The close button, a click outside, the
  browser's back button and Escape all go back. Escape first closes an open menu or leaves a field.
- The view, the place and the open project (on phones, the open step) are in the address, so reloading keeps
  them. Closing something goes back in the browser's history: the back button does not open it again.

## Map

- Each project is a card: status, title, place (in All places only), delay and its cause, cost, end
  date, progress. Without steps, it offers "Add steps".
- Clicking a card anywhere but on a control opens it.
- Inside a project, each step is a card with all its fields, editable in place.
- The **"+"** on the right of a card: a click adds the next card, already linked; dragging it onto
  another card links them. Links that would go round in circles are refused.
- Hovering a link shows a trash button that removes it.
- Cards can be dragged freely, and their positions are kept. Two buttons arrange them, on the map of projects and
  inside a project:
  - **Tidy up**: from left to right in the order of the work. What is in the same column can be done at the same
    time.
  - **Fill the screen**: balanced columns, centered on each other, whose outline has the proportions of the screen.
    Linked cards stay close and arrows still go to the right, but a column no longer means "at the same time".
- Only the cards of the open tab are arranged. They may then cover those of other places in All places.
- A **dashed arrow** between two projects means that only some of the steps of at least one are linked. It is for
  information: the link is removed where it is written, on the step or at the top of the project.
- **New project** asks for the place, unless a place's tab is open. The new card appears below the
  others, with the cursor in its title.

## Cards left empty

A project or a step just created is only saved once something is filled in. Left before that, it disappears: by a
click on the map or on another card, the Tab key, going to another place or view, or closing it if it was open.
The map then goes back to where it was, and there is nothing to undo.

- Filled in means a title, notes, an amount, a date, a duration, a status, or steps for a project.
- Moving the map, zooming, dragging the card, using its menu or clicking an empty part of the toolbar is not
  leaving it. Undoing or redoing something else is.
- It also stays once a link other than the one it was created with is drawn.
- Older items are never removed this way. One still empty when the page is reloaded is gone.

## Tablets

Same display and interactions as on a computer, by touch: drag cards, pinch to zoom, drag the "+" to link.
Touching a link shows its trash button, since there is no hovering. Turning the tablet shows the whole map
again. The budget is next to the places, as in any window up to 1180 px wide.

## Phones

Below 641 px wide, or on a touch screen less than 501 px high, the layout changes. The plan is the same.

- **Bars.** Places and totals at the top; at the bottom, within reach of the thumb, Undo and Redo, the three views and
  the "+" that creates a project.
- **Map** becomes a list, from top to bottom in the order of the work. Links are drawn on the side, like the
  lines of a metro map; dashed when only some steps are linked. Linked cards stay together. Positions on
  the map do not change; between unrelated cards, they decide which comes first.
- Touching a card opens it. Its **"+"** adds the next one, already linked, and opens it.
- **A project** is a full page: its fields, its steps as a list, then the projects it comes after and
  before. Touching one opens it. **Change links** then allows adding and removing them, until **Done**.
- **A step** rises from the bottom with all its fields. The cross, a pull downwards, a touch outside or the
  back gesture close it. "Add the next step" goes on without closing.
- **Linking** is picking from a list, under "Comes after" and "Comes before". For a step, those of the same project come
  first, then the other projects, whole or by step. For a project, whole projects come first, by place, then steps. Only links that are allowed are offered. Touching a linked item opens it;
  the menu next to it removes the link.
- **Timeline** starts in months, with titles above the bars. **To do** opens the step itself.

## Statuses

The user sets a step to _to do_, _in progress_ or _done_. What is displayed is computed:

| Displayed       | Step                                       | Project                                                                |
| --------------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| **Blocked**     | To do, and something before it is not done | Something before it is not done, or none of its steps can move forward |
| **Ready**       | To do, and nothing blocks it               | Not started, nothing blocks it                                         |
| **In progress** | Set by the user                            | At least one step started                                              |
| **Done**        | Set by the user                            | All steps done, and there is at least one                              |

What blocks a project blocks all of its steps. What blocks one step leaves the rest of its project free.

### Blocked steps

| Everything before it is     | In progress | Done |
| --------------------------- | ----------- | ---- |
| at least partly not started | no          | no   |
| started, not all done       | yes         | no   |
| done                        | yes         | yes  |

- Going back to "to do" is always possible.
- A project counts as started once one of its steps is.
- Impossible choices are greyed out in the menu, under "Waiting for ...".

## Links across projects

- **Project to project**: drawn on the map of projects.
- **Everything else**: from the "⋯" menu of the project or step that waits, "Wait for another project…". It lists
  the other projects, each with "The whole project" and its steps:
  - a step can wait for a step, or for a whole project;
  - a project can wait for a whole project, or for a single step.
- A step then says "Waits for ..." or "Unlocks ..." on its card, and a project at its top, with a button to remove
  the link.
- The list has a search, which ignores accents and capitals. The title of a project finds all of its steps.
- A project without steps can be waited for, but is never done: it blocks until steps are added and finished.
- Anything that would create a deadlock is refused, including one spanning both levels: a step of A
  waiting for a step of B while B as a whole waits for A.

## Budget

- Each step has an estimate and a paid amount, both optional. An empty amount means "not known yet",
  never zero.
- The planned cost of an unfinished step is its estimate, or what was paid if that is already more.
  A finished step costs what was paid, or its estimate if no payment was entered.
- A step with neither amount counts as "without a price".
- Amounts are in euros, stored in cents. Both `1,250.50` and `1 250,50` are understood.

## Dates and delays

- A step has an optional due date and an optional duration, in calendar days. A project has an
  optional due date.
- Dates never move by themselves: the app shows the conflict and the user decides.
- Work is expected to end on its due date, but not before today, nor before what blocks it ends plus
  its own duration. The difference with the due date is the delay.
- The delay is worded with its cause: "4 days late because of Electrical wiring", "2 days overdue",
  or "Needs 3 days more than planned".
- A project is as late as its latest step, or later if its own due date is missed by more.

## Timeline

- One row per project, expandable to its steps, earliest first. Projects without any date come last,
  under "No dates yet".
- Solid bar: a due date was set. Dashed bar: deduced from what comes before. The red part is the
  expected overrun.
- Scale in weeks or months, with a line for today. Clicking a bar or a title opens the project.

## To do

Steps that can be worked on now, by due date, in three groups: late, in progress, ready to start. Then
the projects that still have no steps and are not blocked. Status can be changed from there.

## Places

- **New place** opens a panel asking for a title, a color and notes. The place is created with Enter, the button
  or a click outside, only if it has a title. Escape creates nothing.
- The current tab has a pencil, instead of its dot, to change title, color and notes.
- Only an empty place can be deleted, and never the last one.
- **Turn into a place**, in a project's "⋯" menu: each step becomes a project of the new place and
  keeps its progress, amounts, dates and links, with itself as its only step. What came before the
  project now comes before its first steps; what waited for it waits for its last ones.

## About

The "i" next to the app's title says what the app is and thanks the libraries it uses, with their license and a
link. Phones do not have it.

## Signing in

Only online. Cloudflare asks for an email address and sends a code to it, if that address is allowed. The
app itself has no page for this.

## Saving and undoing

- Everything is saved automatically, about half a second after a change. The app only speaks up when
  saving fails, and then keeps trying.
- If the session expires, the app says so and offers to sign in, in another tab. What was not saved yet is
  then saved by itself.
- If the plan was changed in another tab or on another device, or the app was updated, this one refuses to save and asks to be
  reloaded.
- Coming back to the page picks up what was changed on another device, if nothing is waiting to be saved here.
  What could be undone is then forgotten.
- **Undo** goes back one change at a time, up to 100, with the button at the bottom or Cmd+Z. Letters
  typed in a row count as one change. Reloading the page forgets what could be undone.
- **Redo** (Cmd+Shift+Z) does again what was undone. It appears after an undo, and goes away at the next change.
- Deleting, removing a link and turning a project into a place are immediate: the button then also says
  what was done. In a text field, Cmd+Z is the browser's own and only undoes typing.
