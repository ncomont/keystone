# Milestone 3: phones and tablets

Started in December 2026. The goal is to use the app comfortably from a phone or a tablet.

## What was asked

- Tablets: the same display and, overall, the same interactions as on a computer.
- Phones: advice on what suits them, possibly a simplified view with a graphical overview. The screen must be
  well used, and moving around, creating and linking must be easy.
- The same standard as before, inspired by proven apps.

## What was done

1. **Phones have their own layout**: a list in the order of the work with links drawn on the side, a page for a
   project, a sheet for a step, and a bar at the bottom. See [ADR 0008](../adr/0008-phones.md).
2. **Tablets**: controls sized for fingers, links that can be removed by touch, a toolbar that fits an upright
   screen, and a map that adapts when the tablet is turned.
3. **Several devices**: coming back to the page picks up changes made elsewhere.
4. **Closing goes back in the history**, on all devices, so that the back gesture does what one expects.

## Known limits

- **Checked in a desktop browser imitating phones and tablets**, not yet in Safari on a real device: the
  keyboard, the safe areas around the screen and dragging links by touch deserve a check there.
- **Two devices open side by side** still do not see each other's changes until one comes back to the page.
- **Not installable** as an app on the home screen, beyond the bookmark any page can have.
