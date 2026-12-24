# Design

How the app must feel and look. Rules come from the owner's feedback, so breaking one brings back a
complaint already made. Where they come from is in [milestone 1](milestones/1-foundations.md).

The test for any screen: serious, polished, and pleasant enough to want to open it. When in doubt, look
at how Apple's own apps solve the same problem.

## Experience

1. **Edit where it is shown.** No side panel, no form, no edit mode. A new card is created first and
   filled in on the spot, with the cursor in its title.
2. **Never lose the user.** Opening something grows out of what was clicked, and what surrounds it
   stays visible behind. No blank page.
3. **A button looks like a button.** Actions on an object are in a "⋯" menu at its top right. No
   mystery icon, and no secondary action in plain sight.
4. **Ask at the right time, once.** The place is asked at creation. Do not show a control for something
   that hardly ever changes.
5. **When something is impossible, say why.** A blocked step greys out what it cannot do and names what
   it waits for. Delays always come with their cause.
6. **Undo rather than ask for confirmation.**
7. **Report, do not decide.** The app never moves a date or changes another item's status behind the
   user's back.
8. **Every element earns its place.** The preview of steps on cards was removed for being of little use.
   Prefer one line of text to a decoration.
9. **Design the empty state first.** A card without steps, a place without projects, a step without
   price must all look finished. Empty decorative blocks were rejected.
10. **Stay quiet when all is well.** Nothing is said about saving unless it fails.

**The owner likes these; do not lose them:** the way links are drawn by dragging, the "+" on cards, and
the button that tidies up the map.

## Look

- **Color comes from places.** Each has one of eight colors, exposed as `--hue` and `--hue-deep` by
  `data-color`, and used by everything that belongs to it: card header, "+", progress, timeline bars,
  project sheet, background. Set `data-color` on an element and use the variables; do not pass colors
  around.
- **No flat white on white, no sad grey.** The background is softly tinted, and cards stand out through
  layered shadows rather than outlines.
- **Color has a meaning.** Statuses have their own (`--blocked`, `--ready`, `--in_progress`, `--done`)
  and red (`--late`) is for lateness, problems and destructive actions only. A color never
  carries information alone: a word or an icon goes with it.
- **Font:** Instrument Sans, served by the app itself. Hierarchy comes from size and weight.
- **Shape:** three radii and two shadows, all in `src/styles/tokens.css`, the only place for shared
  values. Component styles sit next to the component as CSS modules.
- **Icons:** Lucide only, 13 to 20 px, slightly bolder at small sizes, always optically centered. An
  uncentered cross was one of the first complaints.
- **Arrows** end straight, with a fine rounded head matching the icons, just short of the card.
- **Motion** explains where things come from and go: 0.2 to 0.45 s, with `--ease`. It is disabled when
  the system asks for reduced motion.

## Controls

Reuse `src/components/` before writing anything new:

| Need                           | Use                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------- |
| Menu or small panel            | `Popover` with `MenuItem` and `MenuHeading`. Never a native `<select>`.       |
| Date                           | `DateField` and `Calendar`. Never a native date input.                        |
| Amount or duration             | `AmountField`, `DaysField`                                                    |
| Text                           | `TextArea`, `TitleField`: they grow with their content and refuse suggestions |
| Status                         | `StatusBadge`; `StepStatusMenu` when it can be changed                        |
| Lateness                       | `DelayNote`                                                                   |
| Two or three exclusive choices | `SegmentedControl`                                                            |
| Icon alone                     | `IconButton`, whose label is also its tooltip                                 |

**No typing suggestions.** Safari offered contacts when naming a project. Fields use the attributes in
`TextArea.tsx`, and labels avoid the word "name": say "title".

## Wording

- English, short, plain, sentence case. "Turn into a place", not "Convert to location".
- Shared labels and date formats are in `src/lib/text.ts`, amounts in `src/lib/money.ts`.
- Buttons say what they do. A trailing "…" means that a choice follows.

## Before calling it done

Look at it in a browser, with realistic data and with none: long titles, a card without steps, several
links on one card, 1440×900 and a smaller window. Then look at the details up close: centering,
alignment, line ends, truncated text.
