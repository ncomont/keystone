# 0003: Interface

## Context

The first version had a side panel, native drop-downs, a page per project and a neutral look. The owner
found it unclear, cramped and bland. The resulting rules are in [design.md](../design.md); these are the
decisions that shape the code.

## Decisions

- **Everything is edited in place**, on the cards. A piece of information has a single place on
  screen, and there is no side panel or form.
- **A project opens on top of the current view**, growing out of its card, while the others remain
  visible and blurred behind. The user always sees where they are and how to go back.
- **The sheet is uncovered, not scaled** (`useGrowFromCard.ts`). React Flow measures cards on
  screen and would get them wrong inside a scaled element.
- **What is shown is in the address** (`route.ts`), so the back button and reloading work.
- **Undo rather than confirmation** for deletions, removed links and conversions.
- **Menus use the browser's native popovers**: they appear above the map whatever its zoom, and
  handle Escape and clicks outside.
- **Each place has a color**, used by everything that belongs to it.
- **Links are drawn by our own code** (`arrow.ts`). React Flow's arrowheads stay horizontal whatever the
  angle of the curve, which looked broken.
