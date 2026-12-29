# Requirements

What the owner wants, in lasting terms. How the app meets it is in [product.md](product.md) and
[design.md](design.md); the original requests are in [milestones](milestones/1-foundations.md).

Requirements marked **(owner)** were asked for explicitly. Those marked **(ours)** are choices made
while building, which the owner has seen or been told about but did not ask for: they are easier to
reconsider.

## The person and the need

Someone renovating a house and its land wants to see all the works at once, know what order to do them in,
what they cost, what is late, and what to do next. The app must **help them get organised**.

Some works are done by tradespeople who come on fixed dates, others by the owner, sometimes as
small personal challenges with a deadline.

## Frame

- **(owner)** A web app, in React, called **Keystone**, online and reachable from all their devices.
- **(owner)** Works on tablets and phones. Tablets have the same display and interactions as computers. Phones
  make good use of their screen: moving around, creating steps and linking them must not be a struggle, even
  if that takes a simpler view than the map.
- **(owner)** Every feature is available on every device: work is also managed on the move. When something is
  too risky or does not fit on a small screen, it takes another way of doing it, not its removal.
- **(owner)** A single user. Online, the app needs a login: as simple as possible, not easy to brute-force. A
  code received by email was chosen over a password.
- **(owner)** Hosting and database are free, and not overkill for one person's data. Other projects
  should be able to live in the same place.
- **(owner)** Nothing heavy: no backup system in the app, those of the host are enough. Undo several times in
  a row, without a time limit, and redo when possible; losing that on reload is fine.
- **(owner)** Changes of data format are migrated without the owner having to think about it.
- **(owner)** Everything in the project is in English: interface, documentation, code, commits.
- **(owner)** Local data is test data that can be dropped. Online data is real.

## What it must do

### Places, projects, steps

- **(owner)** Works belong to places, such as the house and the land.
- **(owner)** A project contains steps. One can go inside a project and find its own dependency
  tree: in the bathroom, first this, then the waterproofing of the shower, then the tiling.
- **(owner)** Two levels, projects and steps, are enough for now. No steps inside steps.
- **(owner)** A project that turns out to be too big can become a place of its own, with its own
  projects. Example: a workshop in the garden.
- **(owner)** A place is not created before something was typed for it. A project or a step is shown at once,
  but disappears if it is left empty.
- **(owner)** The place is asked when creating a project. A project does not need to change place
  afterwards, so its card has no control for it.

### Dependencies

- **(owner)** The order of projects must not be easy to break by accident. On phones, changing the links of a
  project must be asked for first, and no single touch on an unexplained button removes a link.
- **(owner)** Projects can block other projects, and steps can block other steps, drawn as links.
- **(owner)** A step can also block a step of another project, since real cases exist: the duct under
  the path must be laid before the workshop gets its electricity, without waiting for the gravel.
- **(owner)** A step can wait for a whole project, and a project for a single step of another one.
- **(owner)** Picking from a long list must be easy: titles of sections that stand out, and a search.
- **(owner)** The status of a blocked step cannot be changed freely, and the interface must show it:
  - it can never be marked as done;
  - it can be marked as in progress only if what comes before it is in progress too.

### Map

- **(owner)** Cards can be arranged in two ways: in the order of the work, which shows what can be done at the same
  time, and in an elegant, well distributed way that makes good use of the screen.

### Budget

- **(owner)** Each step has a budget, and what still has to be priced must be easy to spot.
- **(ours)** Two amounts per step, estimated and paid, with totals per project, per place and overall.

### Dates

- **(owner)** Due dates, for tradespeople's visits and personal goals.
- **(owner)** A timeline of all projects: when they come, what is late, and what that does to the
  other projects.
- **(ours)** Dates never move by themselves ([ADR 0002](adr/0002-dates-and-delays.md)).

## What using it must feel like

- **(owner)** Very visual.
- **(owner)** Serious but polished, a pleasure to use. A bland
  white and grey app was explicitly rejected.
- **(owner)** Inspired by what works and looks good, Apple's products being the example given twice.
- **(owner)** Light and airy: big, crowded cards were rejected.
- **(owner)** The libraries used are thanked in the app, in a discreet place. Not on phones, where it
  takes too much attention.
- **(owner)** Clear: a button must look like a button, and one must always know where one is.
- **(owner)** Information is filled in where it is shown, on the card, not in a panel on the side.

The detailed rules, including everything the owner rejected and why, are in [design.md](design.md).

## What the code must be like

- **(owner)** Very maintainable and readable by a human.
- **(owner)** Well architected, following current standards of a very well made app.

In practice so far: few concepts, small files, names that make comments unnecessary, comments that
only say why, tests on the domain, no dead code, no option nobody uses, and dead code deleted rather
than kept when a design changes.
