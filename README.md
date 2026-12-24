# Keystone

A local web app to plan works on a house and its land: projects, steps, budget, dates and
dependencies. It is made for one person, on their computer or online.

- **Map**: projects as cards, linked in the order they have to be done. Opening a card zooms
  into the map of its steps.
- **Timeline**: when everything happens, what is late, and what that delays.
- **To do**: what can be done now, most urgent first.

## Run it

```bash
npm install   # the first time
npm start     # then open http://localhost:4310
```

To develop with automatic reload, on separate data:

```bash
export KEYSTONE_DATA_DIR=/tmp/keystone KEYSTONE_PORT=4311
npm run seed   # fictional plan, optional
npm run dev    # then open http://localhost:5173
```

Before every commit: `npm run check`.

## Put it online

```bash
npx cf auth login   # the first time
npm run deploy
```

`deployment.local.json`, which Git ignores, says where. Signing in is handled by Cloudflare Access: see
[ADR 0007](docs/adr/0007-login.md) for the first setup.

## Data

Everything is in a [D1](https://developers.cloudflare.com/d1/) database, which is SQLite. On the laptop
its files are in `data/database/`, which Git ignores.

## Code

| Folder            | Role                                                                         |
| ----------------- | ---------------------------------------------------------------------------- |
| `shared/`         | The domain: data model, links, budget, forecast. Pure, tested functions.     |
| `server/`         | Reads and writes the database, on Cloudflare Workers.                        |
| `migrations/`     | The tables of the database.                                                  |
| `scripts/`        | Prepares the local database.                                                 |
| `src/features/`   | One folder per part of the interface: map, project, step, place, timeline... |
| `src/components/` | Generic building blocks: popover, fields, calendar, buttons.                 |
| `src/state/`      | The plan in memory, automatic saving and undo.                               |
| `src/lib/`        | Small helpers: address, money, wording.                                      |

Good starting points: `shared/plan.ts` for the data, `src/App.tsx` for the interface.

## Documentation

| Document                                | Answers                                              |
| --------------------------------------- | ---------------------------------------------------- |
| [requirements.md](docs/requirements.md) | What must it do, and what matters?                   |
| [product.md](docs/product.md)           | What does the app do, by which rules?                |
| [design.md](docs/design.md)             | How must it feel and look, and what was rejected?    |
| [architecture.md](docs/architecture.md) | How is the code organised, and how to change it?     |
| [adr/](docs/adr)                        | Why was it built this way?                           |
| [milestones/](docs/milestones)          | What was asked, what was done, and the known limits? |
