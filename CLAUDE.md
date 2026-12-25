# Keystone: instructions for agents

Web app to plan works on a house and its land. A single user, the owner. Online, it is behind
Cloudflare Access; locally, it has no login.

**Everything in this repository is in English, and the repository is public.** Never write in it a name, an
email address, the address or identifiers of the online app, nor quotes from the owner. Private notes go in
`CLAUDE.local.md`, which Git ignores.

## First priority: clean code, no hacks

This comes before everything else, including speed and visual detail.

- Never use a hack, of any kind: no value nudged by hand until it looks right, no special case that hides a
  symptom, no wrapper that only works around another part. Aim for a clean architecture and code that is
  maintainable and pleasant to read.
- Fix the cause. Removing a wrong setting is better than adding one that compensates for it.
- Challenge the owner when a request would need a hack: say so before coding, and propose the clean way, or
  leaving things as they are. If the platform leaves no clean way, the owner decides.

## Before coding

Read `docs/requirements.md`, `docs/product.md`, `docs/design.md` and `docs/architecture.md`, then the
latest file in `docs/milestones/`. Read an ADR before questioning what it decides.

## Rules

- Domain logic goes in `shared/`, as pure tested functions, never in React components.
- Every change to the plan goes through `shared/operations.ts` or `shared/convertToPlace.ts`.
- Changing the data format requires a new schema version and an entry in `shared/upgradePlan.ts`.
  The app is online: treat what the owner has there as real. What is on their laptop may be dropped.
- Colors, shadows and radii come from `src/styles/tokens.css`.
- Reuse `src/components/`; no native drop-down or date input.
- Avoid the word "name" in field labels: Safari would suggest contacts.
- Local servers only listen on `127.0.0.1`. Deploy only with `npm run deploy`, when the owner says so.
- Never develop or test on `data/`: set `KEYSTONE_DATA_DIR`. Port 4310 is the owner's.
- Check every visible change in a browser, including empty states.
- `npm run check` must pass before every commit. Commit only when the owner says so.

## Keep the documentation true

In the same change as the code:

- behavior changes: `docs/product.md`;
- the owner states a preference or rejects something: `docs/requirements.md` or `docs/design.md`;
- a structural decision: a new ADR;
- what was asked and what was done, in neutral words: the current file in `docs/milestones/`. Start a new
  one for each milestone.
