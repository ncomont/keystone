# 0008: Phones

## Context

The app has to work on tablets and phones. On a tablet, the map works as it is once it can be touched. On a
phone, six cards already have to be shrunk until they cannot be read, and dragging a link between two cards
that do not fit on screen together is a struggle.

Mind-mapping apps such as MindNode face the same problem, and offer an outline next to their canvas.

## Options

- **The same map, smaller**: constant zooming and moving around.
- **A read-only map and separate forms**: two places for the same information.
- **A plain list**: easy to use, but the dependencies, which are the point of the app, would be gone.
- **A list in the order of the work, with the links drawn on the side.** Chosen.

## Decisions

- **Phones have a list instead of the map** (`features/flow/`). It scrolls one way, shows cards at full size,
  and still draws every link. It is computed from the links; nothing more is stored.
- **A step opens in a sheet** with the fields of its card. This departs from editing on the card
  ([0003](0003-interface.md)): cards with all fields would fill the screen one by one.
- **Links are picked from lists**, which only offer what is allowed, instead of being dragged.
  Those between projects are only shown until one asks to change them: it was too easy to break the main map
  from there. Leaving them out of phones was rejected.
- **Tablets keep the interface of computers**, with larger controls when the pointer is a finger.
- **React chooses the layout, not only CSS**, since the two maps have little in common. A single place
  defines what a phone is (`lib/layout.ts`).

## Consequences

- Cards cannot be moved from a phone. What is created there is placed next to what comes before.
- Something new on a project or a step has to be shown in both layouts: `StepDetails` covers the fields of
  steps; `ProjectCard` and `ProjectTile` are separate.
