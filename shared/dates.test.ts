import { expect, test } from 'vitest';
import { currentDay, firstOfMonth, fromDay, toDay, weekday } from './dates.ts';

test('converts both ways, across the end of a year and a leap day', () => {
  expect(fromDay(toDay('2026-12-31') + 1)).toBe('2027-01-01');
  expect(fromDay(toDay('2028-02-28') + 1)).toBe('2028-02-29');
});

test('uses the local calendar day, even late at night', () => {
  expect(fromDay(currentDay(new Date(2027, 0, 31, 23, 59)))).toBe('2027-01-31');
});

test('knows weekdays and months', () => {
  expect(weekday(toDay('2027-01-04'))).toBe(0);
  expect(weekday(toDay('2027-01-10'))).toBe(6);
  expect(fromDay(firstOfMonth(toDay('2026-12-23'), 1))).toBe('2027-01-01');
});
