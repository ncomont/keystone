# Design

How the app must feel and look. Rules come from the owner's feedback, so breaking one brings back a
complaint already made. Where they come from is in [milestone 1](milestones/1-foundations.md).

The test for any screen: serious, polished, and pleasant enough to want to open it. When in doubt, look
at how Apple's own apps solve the same problem.

## Experience

1. **Edit where it is shown.** No side panel, no form, no edit mode. A new card is created first and
   filled in on the spot, with the cursor in its title. Left empty, it disappears.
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
10. **Nothing moves by itself.** What appears must not push what is already there: the pencil of a place takes
    the spot of its dot, and Undo stays put when Redo appears.
11. **Stay quiet when all is well.** Nothing is said about saving unless it fails.

**The owner likes these; do not lose them:** the way links are drawn by dragging, the "+" on cards, and
the button that tidies up the map, whose columns show what can be done at the same time.

## Touch

- **Tablets are computers without a mouse**: same screens. Nothing may depend on hovering, and what is
  touched is at least 42 px, through `@media (pointer: coarse)`. Computers keep their density.
- **Phones have their own layout**, never a shrunken map. One scrolling direction, frequent actions at the
  bottom, and a list to pick from instead of a precise drag.
- **Text fields are at least 16 px** on touch screens: below that, iPhones zoom into the page.
- What is fixed at the bottom uses `--bar-bottom`, and what scrolls under it ends with `--bar-space`.

## Look

- **Color comes from places.** Each has one of eight colors, exposed as `--hue` and `--hue-deep` by
  `data-color`, and used by everything that belongs to it: card header, "+", progress, timeline bars,
  project sheet, background. Set `data-color` on an element and use the variables; do not pass colors
  around.
- **Cards stay light.** One strong element each, the title. The status is plain text unless it can be changed, the
  tint is faint, and the rest is small and grey. Big, crowded cards were rejected.
- **No frame around the text being typed**, but a soft tint, clear of the "+". A blue frame was rejected.
- **Rounded shapes never touch or overlap**: leave a real gap, or put one inside the other.
- **Fixed-width digits only in columns**: elsewhere they leave odd gaps, notably after "€". Do not
  tighten the letters of amounts either, nor adjust the "€" by hand: the spacing of the font is right.
- **No flat white on white, no sad grey.** The background is softly tinted, and cards stand out through
  layered shadows rather than outlines.
- **Color has a meaning.** Statuses have their own (`--blocked`, `--ready`, `--in_progress`, `--done`)
  and red (`--late`) is for lateness, problems and destructive actions only. A color never
  carries information alone: a word or an icon goes with it.
- **Font:** Instrument Sans, served by the app itself. Hierarchy comes from size and weight.
- **Shape:** three radii and three shadows, all in `src/styles/tokens.css`, the only place for shared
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
| Long list to pick from         | `ChoiceList`: sections in the color of their place, and a search              |
| Menu or small panel            | `Popover` with `MenuItem` and `MenuHeading`. Never a native `<select>`.       |
| Date                           | `DateField` and `Calendar`. Never a native date input.                        |
| Amount or duration             | `AmountField`, `DaysField`                                                    |
| Text                           | `TextArea`, `TitleField`: they grow with their content and refuse suggestions |
| Status                         | `StatusBadge`, `isPlain` on cards; `StepStatusMenu` when it can be changed    |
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
links on one card, 1440×900, a tablet (744×1133) and a phone
(390×844, and 320 wide). Then look at the details up close: centering,
alignment, line ends, truncated text.
