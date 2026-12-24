import { expect, test } from 'vitest';
import { fromDay, toDay, weekday } from '../../../shared/dates.ts';
import type { Forecast } from '../../../shared/forecast.ts';
import { mondaysIn, monthsIn, rangeOf } from './scale.ts';

const today = toDay('2026-12-23');

test('covers late work, up to its expected end, and whole weeks', () => {
  const late: Forecast = {
    bar: { start: toDay('2026-11-10'), end: toDay('2026-11-12') },
    hasDueDate: true,
    expectedEnd: toDay('2027-03-01'),
    lateDays: 109,
    isOverdue: true,
    cause: null,
  };
  const range = rangeOf([late], today);
  expect(range.start).toBeLessThan(toDay('2026-11-10'));
  expect(range.end).toBeGreaterThan(toDay('2027-03-01'));
  expect([weekday(range.start), weekday(range.end)]).toEqual([0, 0]);
});

test('still shows the days around today when nothing is planned', () => {
  const range = rangeOf([], today);
  expect(range.start).toBeLessThan(today);
  expect(range.end).toBeGreaterThan(today);
});

test('splits into weeks and months', () => {
  const range = { start: toDay('2026-12-21'), end: toDay('2027-01-11') };
  expect(mondaysIn(range).map(fromDay)).toEqual(['2026-12-21', '2026-12-28', '2027-01-04']);
  expect(monthsIn(range).map(({ start }) => fromDay(start))).toEqual(['2026-12-21', '2027-01-01']);
});
