# Milestone 2: online

Started in December 2026. The goal is to use the app from several devices, for free and without anything
heavy to maintain.

## What was done

1. **A database.** Options were compared and Cloudflare D1 chosen. Changes of format are applied by
   themselves. See [ADR 0006](../adr/0006-database.md).
2. **Repeated Undo.** It covers every change, up to 100 in a row and without a time limit, in memory only. It
   replaces daily copies kept by the app, judged too heavy.
3. **A login**, with a code sent by email. See [ADR 0007](../adr/0007-login.md).
4. **A name**: the app, formerly Chantier, became Keystone.
5. **The first deployment.** Visitors without a session are stopped, and signing in was tested for real.
6. **A public repository.** Identifiers of the deployment and private notes are in files that Git ignores.

## Known limits

- **Computing time online has not been measured** with a large plan.
- **Not designed for phones** yet: done in [milestone 3](3-phones-and-tablets.md).
- **A page left open does not notice changes made on another device** until it tries to save: improved in
  milestone 3.
- **Going back in time** is done with Cloudflare's tools, up to 7 days.
- **No redo**: done in [milestone 4](4-polish.md).
