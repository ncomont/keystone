# 0002: Dates and delays

## Context

Dates come from outside, such as the day a tradesperson is booked, or are personal goals. The
plan must show what is late and what that delays, without demanding dates everywhere.

## Decisions

- **Dates are never moved automatically.** A booked day stays booked: the app reports the conflict
  and lets the user decide.
- **Due dates and durations are optional.** Whatever is missing is deduced from what comes before,
  and shown as a dashed bar.
- **The delay is a forecast** (`shared/forecast.ts`), computed on display. Work is expected to end
  on its due date, but not before today, nor before what blocks it ends plus its own duration.
  The gap with the due date is the delay, and whichever blocker imposes it is the cause.
- **Durations are in calendar days.** Weekends often are when works happen in a house.
- **Dates have no time or time zone.** They are stored as `2027-01-31` and computed as day numbers
  (`shared/dates.ts`).

## Consequences

An early finish does not bring forward what follows: the user moves dates themselves.
