# Milestone 4: polish

Started in December 2026. The goal is an app that is beautiful, fluid and pleasant, rather than new features.

## What was asked

- A thorough round of polish, from a list of corrections.
- Corrections to [milestone 3](3-phones-and-tablets.md), once tried on a real phone and tablet.
- A place must not exist before something was typed for it.
- The pencil of a place must not push the other tabs, nor touch the tab.
- Redo, when possible.
- Better spacing between "€" and the amount, but only as the font intends: nothing adjusted by hand.
- No hacks, in this project or any other: clean, maintainable code is the first priority.
- The code reviewed for hacks, and all of those found removed.
- On phones, links between projects must not be so easy to remove from the page of a project, yet
  everything must remain possible on every device.
- Lighter, airier project cards, without the blue frame around the title.
- A project or a step left empty disappears.
- No "React Flow" mention on the map; an "about" with thanks to the libraries instead.

## What was done

1. **New places are drafts** until they have a title and are confirmed.
2. **The pencil replaces the dot** of the current tab, so nothing moves.
3. **Redo**, next to an Undo that stays in place. Neither overlaps an open project any more.
4. **Amounts** no longer use fixed-width digits, which caused the odd gaps.
5. **Cards** are narrower, with a plain status, a fainter tint, smaller text and softer shadows. Fields being
   typed in have a soft tint instead of a frame.
6. **About**, next to the app's title, except on phones where it was too visible. The mention on the map is hidden, as the MIT license of React Flow allows.
7. **Cards left empty disappear**, without leaving anything to undo, and the map goes back to where it was.
8. **The budget** no longer overlaps the views on windows about 1000 px wide, and is always on two lines on phones.
9. **On phones, the scale of the timeline** has room around it.
10. **Empty cards are never saved**, instead of being saved then erased. Nothing listens to clicks on the whole page
    any more, and Undo and Redo do not know about them.
11. **The camera waits for facts, not for delays**: when turning a tablet, tidying up, or opening the app on a project.
12. **Layouts without adjusted values**: the pencil of a place, Undo and Redo, the tint of cards on phones, the
    header of the timeline. On phones, the line of today passes behind titles instead of crossing them.
13. **On phones, the links of a project are changed on purpose only**, after "Change links". Removing a link, between
    projects or steps, takes a menu that says so.
14. **Cleaning up**: colors in `tokens.css`, one budget, shared empty messages and place labels, and no effect that
    leaves out something it depends on.

Milestone 3 and all of the above were put online on 25 December 2026.

## Known limits

- **Checked in a desktop browser only**, imitating phones and tablets.
- **Phones cannot reorder unrelated cards**: their order comes from their positions on the map.
