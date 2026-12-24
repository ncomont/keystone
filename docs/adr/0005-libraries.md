# 0005: Libraries

## Context

The code must stay maintainable for years by one person. Each library is something to learn and to
update, so it must save more than it costs.

## Decisions

| Need                   | Choice                       | Why                                                          |
| ---------------------- | ---------------------------- | ------------------------------------------------------------ |
| Interface              | React                        | Asked for by the owner                                       |
| Build                  | Vite                         | The usual choice for a React app without a hosted backend    |
| Map                    | React Flow (`@xyflow/react`) | Dragging, zooming and linking are hard to get right          |
| Tidy up                | dagre                        | Lays out graphs by order; React Flow does not                |
| State                  | Zustand                      | One small store; no need for more                            |
| Data model             | zod                          | One definition gives the checks and the types                |
| Server                 | None, on Cloudflare Workers  | Two routes; see [0006](0006-database.md)                     |
| Login check            | jose                         | Security code is not to be written by hand                   |
| Icons, font            | Lucide, Instrument Sans      | Consistent, and bundled: nothing is loaded from the internet |
| Tests, lint and format | Vitest, Biome                | Fast, and little to configure                                |
| Styles                 | CSS modules and variables    | The browser is enough                                        |

Node runs the TypeScript of `server/` and `shared/` directly, without a build step. This is why imports
end in `.ts`, and why only syntax that can simply be erased is allowed.

**Written ourselves**, because the browser provides most of it or a library would be out of proportion:
menus (native popovers), calendar, timeline, router, form fields.

## Consequences

The bundle is over 500 kB, which is irrelevant on the same computer.
