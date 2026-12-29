# Milestone 6: more polish

Started on 28 December 2026.

## What was asked

- Next to "Tidy up", which stays as it is, another way of arranging cards: elegant and well distributed on the screen,
  cards fitting in with each other.

## What was done

1. **"Fill the screen"**, above "Tidy up", for projects and for steps. It fills columns of similar heights, as many as
   suits the shape of the screen, and keeps linked cards next to each other.
2. **Arranging cards already in place** no longer adds something to undo.

## Known limits

- **Arranging a single place** may put its cards over those of other places in All places, with both buttons. Positions
  are shared between tabs.
- **A long chain stays a long line**: arrows always go to the right, so it is never folded.
