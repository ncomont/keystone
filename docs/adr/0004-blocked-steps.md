# 0004: Status of blocked steps

## Context

A step could be marked as done while what came before it was not, which makes no sense. But works
often overlap: tiling can begin in one corner while the waterproofing ends in another.

## Decisions

- **A blocked step can never be done.** It can only start once everything before it has started. The
  second part was a condition set by the owner.
- **The rule lives in the domain** (`canSetStatus`), and `setStepStatus` applies it. `updateStep` does
  not accept a status, so the rule cannot be bypassed by accident.
- **All blockers count**, and those of the project too. A project has started once one of its steps has.
- **The interface greys out what is refused** and says what the step waits for.
- **Going back to "to do" is always allowed**, to correct a mistake.

## Consequences

Later steps are left alone when an earlier one is reopened, or when a link to finished work is added:
the app does not change items the user did not touch. A finished step can therefore follow one that is
not.
