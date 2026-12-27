import { describe, expect, test } from 'vitest';
import { fromDay, toDay } from './dates.ts';
import { forecastPlan } from './forecast.ts';
import type { Plan, Step } from './plan.ts';
import { makeLinks, makePlan, makeProject, makeStep } from './testing.ts';

const TODAY = toDay('2027-01-15');

/** Plumbing, then sealing, then tiling. */
function bathroom(changes: Record<string, Partial<Step>>): Plan {
  return makePlan({
    projects: [makeProject('bathroom')],
    steps: ['plumbing', 'sealing', 'tiling'].map((id) => makeStep(id, 'bathroom', changes[id])),
    stepLinks: makeLinks(['plumbing', 'sealing'], ['sealing', 'tiling']),
  });
}

function stepForecast(plan: Plan, id: string) {
  const forecast = forecastPlan(plan, TODAY).steps.get(id);
  if (!forecast) throw new Error(`No forecast for ${id}`);
  const { expectedEnd, lateDays, isOverdue, cause } = forecast;
  return {
    expectedEnd: expectedEnd === null ? null : fromDay(expectedEnd),
    lateDays,
    isOverdue,
    cause: cause?.id ?? null,
  };
}

describe('steps', () => {
  test('are on time when everything fits', () => {
    const plan = bathroom({
      plumbing: { dueDate: '2027-01-20' },
      sealing: { dueDate: '2027-01-25', durationDays: 2 },
    });
    expect(stepForecast(plan, 'sealing')).toEqual({
      expectedEnd: '2027-01-25',
      lateDays: 0,
      isOverdue: false,
      cause: null,
    });
  });

  test('an overdue step delays what comes after it, by its duration', () => {
    const plan = bathroom({
      plumbing: { dueDate: '2027-01-10' },
      sealing: { dueDate: '2027-01-16', durationDays: 3 },
      tiling: { dueDate: '2027-01-30' },
    });
    expect(stepForecast(plan, 'plumbing')).toMatchObject({ lateDays: 5, isOverdue: true });
    expect(stepForecast(plan, 'sealing')).toEqual({
      expectedEnd: '2027-01-18',
      lateDays: 2,
      isOverdue: false,
      cause: 'plumbing',
    });
    // Enough margin to absorb the delay.
    expect(stepForecast(plan, 'tiling').lateDays).toBe(0);
  });

  test('a delay goes through steps that have no date', () => {
    const plan = bathroom({
      plumbing: { dueDate: '2027-02-10' },
      sealing: { durationDays: 4 },
      tiling: { dueDate: '2027-02-12' },
    });
    expect(stepForecast(plan, 'tiling')).toMatchObject({ lateDays: 2, cause: 'sealing' });
  });

  test('a step that should already have started is late by itself', () => {
    const plan = bathroom({ plumbing: { dueDate: '2027-01-16', durationDays: 5 } });
    expect(stepForecast(plan, 'plumbing')).toMatchObject({
      lateDays: 3,
      isOverdue: false,
      cause: null,
    });
  });

  test('a finished step is never late and delays nothing', () => {
    const plan = bathroom({
      plumbing: { dueDate: '2027-01-01', status: 'done' },
      sealing: { dueDate: '2027-01-15' },
    });
    expect(stepForecast(plan, 'plumbing')).toMatchObject({ lateDays: 0, isOverdue: false });
    expect(stepForecast(plan, 'sealing').lateDays).toBe(0);
  });
});

describe('projects', () => {
  test('a late project delays the ones that wait for it', () => {
    const plan = makePlan({
      projects: [makeProject('trench', { dueDate: '2027-01-12' }), makeProject('terrace')],
      steps: [
        makeStep('dig', 'trench', { durationDays: 3 }),
        makeStep('slab', 'terrace', { dueDate: '2027-01-18', durationDays: 5 }),
      ],
      projectLinks: makeLinks(['trench', 'terrace']),
    });
    const { projects, steps } = forecastPlan(plan, TODAY);
    expect(projects.get('trench')).toMatchObject({ lateDays: 5, isOverdue: true });
    expect(projects.get('trench')?.cause?.id).toBe('dig');
    expect(steps.get('slab')).toMatchObject({ lateDays: 4 });
    expect(steps.get('slab')?.cause?.id).toBe('trench');
    expect(projects.get('terrace')).toMatchObject({ lateDays: 4, isOverdue: false });
  });

  test('a late project delays the step that waits for it, and not the others', () => {
    const plan = makePlan({
      projects: [makeProject('workshop', { dueDate: '2027-01-20' }), makeProject('bedroom')],
      steps: [
        makeStep('move', 'bedroom', { dueDate: '2027-01-18' }),
        makeStep('door', 'bedroom', { dueDate: '2027-01-18' }),
      ],
      projectToStepLinks: makeLinks(['workshop', 'move']),
    });
    expect(stepForecast(plan, 'move')).toMatchObject({ lateDays: 2, cause: 'workshop' });
    expect(stepForecast(plan, 'door').lateDays).toBe(0);
  });

  test('are expected to end on their due date, even if their steps end earlier', () => {
    const plan = makePlan({
      projects: [makeProject('bathroom', { dueDate: '2027-02-26' }), makeProject('painting')],
      steps: [
        makeStep('tiling', 'bathroom', { dueDate: '2027-01-22' }),
        makeStep('walls', 'painting', { durationDays: 3 }),
      ],
      projectLinks: makeLinks(['bathroom', 'painting']),
    });
    expect(stepForecast(plan, 'walls').expectedEnd).toBe('2027-03-01');
  });

  test('span their steps on the timeline, and have no place on it without dates', () => {
    const plan = makePlan({
      projects: [makeProject('roof'), makeProject('garden')],
      steps: [
        makeStep('a', 'roof', { dueDate: '2027-02-03', durationDays: 3 }),
        makeStep('b', 'roof', { dueDate: '2027-02-20' }),
        makeStep('c', 'garden'),
      ],
    });
    const { projects } = forecastPlan(plan, TODAY);
    expect(projects.get('roof')?.bar).toEqual({
      start: toDay('2027-02-01'),
      end: toDay('2027-02-20'),
    });
    expect(projects.get('garden')?.bar).toBeNull();
  });
});
