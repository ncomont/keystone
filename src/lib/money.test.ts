import { expect, test } from 'vitest';
import { centsToInput, inputToCents } from './money.ts';

test.each([
  ['1250', 125000],
  ['1,250', 125000],
  ['1,250.50', 125050],
  ['1 250,50 €', 125050],
  ['19.9', 1990],
  ['0', 0],
  ['', null],
  ['about 100', undefined],
  ['-5', undefined],
])('reads "%s"', (text, cents) => {
  expect(inputToCents(text)).toBe(cents);
});

test.each([
  [null, ''],
  [125000, '1250'],
  [125050, '1250.50'],
])('displays %s', (cents, text) => {
  expect(centsToInput(cents)).toBe(text);
});
