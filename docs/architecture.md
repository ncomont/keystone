# Architecture

How the code is organised and how to change it safely. The reasons behind the choices are in the
[decision records](adr).

## Overview

```
 browser                                          Cloudflare Worker (locally: 127.0.0.1:4310)
 ┌──────────────────────────────────────┐         ┌───────────────────────────┐
 │ src/features  → change(operation) →  │   PUT   │ server/app.ts             │
 │      ↑               src/state/      │ ──────→ │   validates the plan      │
 │      └── plan ←──── planStore.ts     │ ←────── │ server/planRepository.ts  │
 └──────────────┬───────────────────────┘   GET   │   D1 database             │
                │ uses                            └─────────────┬─────────────┘
                └────────────→  shared/ (the domain)  ←─────────┘
```

- `shared/` knows nothing of React, the browser or the server.
- `server/` only reads, validates and writes the plan. It has no domain logic. `worker.ts` is the entry
  point on Cloudflare, and `access.ts` checks that the user is signed in.
- `scripts/` prepares the local database. It runs in Node, never on Cloudflare.
- `cloudflare.config.ts` describes the deployment, `deployment.ts` reads its identifiers
  from a file that Git ignores, `migrations/` the tables.
- `src/` displays the plan and sends operations. It has no domain logic either.

## Life of a change

1. A component calls `change((plan) => operation(plan, ...))` from the store.
2. The operation, a pure function of `shared/`, returns a new plan, or **the same object** when it
   refuses. The store then does nothing.
3. The store updates the screen at once, and saves the whole plan 400 ms later.
4. The server compares the revision number. If another tab saved in between, it answers 409 and this
   tab stops saving until it is reloaded.
5. The write itself checks the revision, so two simultaneous saves cannot both pass.

Every change can be undone and redone: `src/state/history.ts` keeps the plans in memory. Give `change` a
second argument, such as `Deleted “Tiling”`, to say what was done next to the Undo button.

**Empty items are drafts.** The store holds two plans: `plan` is what is on screen, `planToSave` the same without the
projects and steps just created and still empty. Only the second is saved, and undoing works on it. The store
notices by itself what a change created empty: code that creates a project or a step has nothing to do. Leaving a
draft is said with `leave(ids)`: by the map when one turns to something else, by `useLeaveDrafts` when a draft is no
longer on screen, and by `App` when a project has finished closing.

Everything else is computed on display, never stored: status, totals, delays, dashed arrows.

## The domain

| File                | Role                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `plan.ts`           | The data model as zod schemas: the single definition for the database, the API and the types  |
| `create.ts`         | New places, projects and steps                                                                |
| `operations.ts`     | Every change to the plan                                                                      |
| `convertToPlace.ts` | The one change big enough to have its own file                                                |
| `links.ts`          | Links between items of any kind (`ItemRef`): where they are kept, what waits for what, cycles |
| `precedence.ts`     | Whether a link would create a deadlock, across both levels                                    |
| `status.ts`         | Blocked, ready, in progress, done; what a blocked step may do                                 |
| `forecast.ts`       | Expected ends, delays and their causes                                                        |
| `budget.ts`         | Totals                                                                                        |
| `drafts.ts`         | Items just created, and whether they are still empty                                          |
| `positions.ts`      | Where new cards go                                                                            |
| `dates.ts`          | Calendar days as plain numbers                                                                |
| `upgradePlan.ts`    | Turns a plan in an older format into the current one                                          |
| `testing.ts`        | Builders for tests                                                                            |

The model is flat: places, projects, steps, and four lists of links, all referring to each other by id. Each list is for
one combination of projects and steps ([ADR 0009](adr/0009-links-of-any-kind.md)): go through `linkItems`, `unlinkItems`,
`waitsFor` and `unlocks` rather than picking a list.

## The interface

- `App.tsx` reads the route, computes the forecast once, and shows a view plus the open project.
- `features/map/DependencyMap.tsx` is the generic map, used by both `ProjectsMap` and `StepsMap`. It
  knows about cards and links, not about projects or steps.
- `features/map/layout.ts` arranges cards in the order of the work, and `fillScreen.ts` in the proportions of the
  screen. The second compares arrangements by a cost: to change what looks good, change `COST`, not positions.
- `features/map/Camera.tsx` holds every camera movement. It reacts to what React Flow says (cards measured, view
  fitted, size of the map), never to a delay.
- `features/project/useGrowFromCard.ts` animates the opening of a project.
- `lib/layout.ts` tells phones and narrow windows from the rest, once for all: `useIsPhone()` and `useIsNarrow()`
  in components, `[data-layout="phone"]` in styles. Do not write a limit again in a media query.
- On phones, `features/flow/` replaces `features/map/`. `Flow.tsx` is the generic list, `rails.ts` the pure
  calculation of the order and of the links on the side. `features/links/` picks links from lists, there
  and in the menus of other devices, and shows those that maps do not draw.
- `features/step/StepSheet.tsx` shows a step on phones. `StepDetails.tsx` holds the fields, shared with the
  card of the map.
- `lib/route.ts` is the address. Navigate with `navigate({ ... })`, which keeps the parts not given.
- `state/planStore.ts` is the only store. Keep local state in components.

## Recipes

### Add a field to a step

1. `shared/plan.ts`: the schema. This changes the data format, see below.
2. `shared/create.ts` and `shared/testing.ts`: its starting value.
3. `src/features/step/StepDetails.tsx`: show and edit it. `updateStep` already accepts it.
4. `shared/convertToPlace.ts`: decide what becomes of it when the step turns into a project.
5. `docs/product.md`.

### Add an action

Write the operation in `shared/operations.ts` with a test, returning the same plan when it is not
allowed. Then call it through `change`. If the interface needs to know beforehand, export the check too,
as `canSetStatus` and `canRemovePlace` do, and use it in both.

### Add a view

Add it to `VIEWS` in `lib/route.ts`, to `VIEW_OPTIONS` in `features/toolbar/views.tsx`, and to `App.tsx`.

### Changing the data format

**The app is online: treat the owner's data there as real.** Nothing may be lost, and they must never have to
think about migrations. What is on their laptop is test data that can be dropped.

1. Increase `SCHEMA_VERSION` in `shared/plan.ts`.
2. Add one function to `UPGRADES` in `shared/upgradePlan.ts`, from the previous version to the new one.
   Never change an entry already used.
3. Test it on a sample plan of the previous version.
4. Deploy, when the owner says so.

The rest is automatic: the first time the plan is loaded, it is upgraded and saved.
Tabs still open on the older version are asked to reload.

A change to the **tables** themselves is rare, since the plan is one JSON document. It takes a new
numbered file in `migrations/`, which `npm start` applies.

## Developing

```bash
export KEYSTONE_DATA_DIR=/tmp/keystone KEYSTONE_PORT=4311
npm run seed   # fictional plan covering delays, blocked steps, links between projects
npm run dev    # then open http://localhost:5173
```

To see it as `npm start` serves it, run `npm start` with the same two variables, then open port 4311.

- **Never use `data/`**, not even to read it: it is the owner's own, even while it only holds test data.
- The database is in `database/` inside `KEYSTONE_DATA_DIR`. Its file is named after
  `LOCAL_DATABASE_ID`: never change it, or the plan would seem to be gone.
- Scripts that open the database need the app using it to be stopped.
- Port 4310 is the owner's. Theirs usually runs in a terminal while you work: leave it alone, and only
  stop what you started.
- The owner sees a change only after restarting `npm start`.
- `npm run deploy` checks everything, updates the online tables, then the app. It is the only thing that uses
  the `online` mode of `cloudflare.config.ts`; every other build has no login and no public address.
- `EADDRINUSE` on `npm start` means that the app is already running in another terminal.
- `npm run check` runs lint, types, tests and build. The warnings about chunk size and "use no memo"
  are harmless.

Tests cover the domain, the server and small calculations of the interface. Components have none, so
check them in a browser.

## Traps already met

- **`ctx.access` is always empty here**: Cloudflare does not pass it to apps that also serve files. This is
  why `access.ts` checks the token itself.
- **React Flow measures cards on screen.** Scaling an element that contains a map gives wrong sizes:
  uncover it instead, as `useGrowFromCard` does.
- **The camera must wait** for the cards to be measured (`useNodesInitialized`).
- **`fitView` padding given as a number is in pixels.** Use percentages.
- **Controls inside cards need `nodrag`**, and scrollable ones `nowheel`, or the map moves with them.
  `Popover`, `TextArea` and the fields already have them.
- **A closing project is still on screen.** It is `inert` meanwhile; without that, a click there created
  an empty step.
- **`onNodeClick` also fires for controls** in a card: `isOnControl` tells them apart.
- **`Escape`** is handled in `ProjectSheet`, before the browser closes the menu, so that one press does
  one thing.
- **`position: fixed` is relative to an ancestor** that has a `translate`, `transform` or `filter`.
- **A popover has no width until it is open**: this is why `Popover` keeps it on screen with a
  `ResizeObserver`, which also covers content that changes size.
- **React's `autoFocus` does nothing in a popover**, still hidden when its content appears. `TitleField` also sets
  the `autofocus` property, which the browser reads when opening it. It alone puts the cursor in a new title.
- **Automated browsers** may pause animations while the page is not visible: wait before clicking.
