# 0009: Links of any kind

## Context

Links existed between two projects, or between two steps. Real works need the other two: moving the content of a
room waits for the whole workshop, while painting its door does not; a bedroom waits for one drain of the bathroom,
not for its tiling. Without them, one had to invent steps, or link every first step of a project.

## Decisions

- **Anything can wait for anything**: four combinations, one operation (`linkItems`).
- **One list per combination**, next to the two that existed. A single list would need the type of both ends in every
  link, because a project and a step can have the same id (`convertToPlace.ts`), and would change what the maps read.
  `LINK_LISTS` is the only place that knows which list is which.
- **A project that waits blocks all of its steps**, whatever it waits for. A step that waits blocks only itself.
- **Maps only draw links between their own cards.** The others are written on the step, or at the top of the project,
  and show as dashed arrows between projects.

## Consequences

The format is version 3. Version 2 plans get two empty lists. `precedence.ts` already had a start and an end for each
project, so deadlocks are refused in the same way for all four.
