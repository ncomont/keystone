import { PlanRepository } from '../server/planRepository.ts';
import { currentDay, fromDay } from '../shared/dates.ts';
import { type Plan, planSchema } from '../shared/plan.ts';
import { makeLinks, makeProject, makeStep } from '../shared/testing.ts';
import { applyMigrations, withLocalDatabase } from './localDatabase.ts';

/**
 * Writes a fictional plan to develop with: delays, blocked steps, links between projects, and a
 * project without steps. Dates are relative to today, so that delays stay the same.
 */

// Without it, this would overwrite the real plan.
if (!process.env.KEYSTONE_DATA_DIR)
  throw new Error('Set KEYSTONE_DATA_DIR to a folder for test data first');

const inDays = (days: number) => fromDay(currentDay() + days);
const at = (column: number, row = 0) => ({ x: column * 380, y: row * 360 });

const plan: Plan = {
  places: [
    { id: 'house', name: 'House', notes: '', color: 'clay' },
    { id: 'land', name: 'Land', notes: '', color: 'moss' },
  ],
  projects: [
    makeProject('roof', { name: 'Roof insulation', position: at(0) }),
    makeProject('bath', { name: 'Bathroom renovation', dueDate: inDays(65), position: at(1) }),
    makeProject('paint', { name: 'Bedroom painting', dueDate: inDays(72), position: at(2) }),
    makeProject('trench', {
      placeId: 'land',
      name: 'Trench to the workshop',
      position: at(0, 1),
    }),
    makeProject('workshop', { placeId: 'land', name: 'Workshop', position: at(1, 1) }),
    makeProject('garden', { placeId: 'land', name: 'Vegetable garden', position: at(2, 1) }),
  ],
  steps: [
    makeStep('remove', 'roof', {
      name: 'Remove old insulation',
      status: 'done',
      estimateCents: 40_000,
      paidCents: 42_000,
      dueDate: inDays(-19),
      durationDays: 3,
    }),
    makeStep('insulate', 'roof', {
      name: 'Lay new insulation',
      status: 'in_progress',
      estimateCents: 320_000,
      paidCents: 100_000,
      dueDate: inDays(-5),
      durationDays: 5,
      position: at(1),
    }),
    makeStep('plumbing', 'bath', {
      name: 'Plumbing',
      notes: 'Ask for the shower drain height before the screed.',
      estimateCents: 180_000,
      dueDate: inDays(13),
      durationDays: 4,
    }),
    makeStep('wiring', 'bath', {
      name: 'Electrical wiring',
      estimateCents: 65_000,
      dueDate: inDays(16),
      durationDays: 2,
      position: at(0, 1),
    }),
    makeStep('waterproofing', 'bath', {
      name: 'Waterproofing',
      estimateCents: 45_000,
      dueDate: inDays(15),
      durationDays: 3,
      position: at(1),
    }),
    makeStep('tiling', 'bath', {
      name: 'Tiling',
      estimateCents: 210_000,
      dueDate: inDays(30),
      durationDays: 6,
      position: at(2),
    }),
    makeStep('coats', 'paint', {
      name: 'Two coats of paint',
      estimateCents: 30_000,
      durationDays: 3,
    }),
    makeStep('digger', 'trench', {
      name: 'Rent the digger',
      estimateCents: 35_000,
      dueDate: inDays(23),
      durationDays: 1,
    }),
    makeStep('duct', 'trench', {
      name: 'Lay the electrical duct',
      estimateCents: 12_000,
      dueDate: inDays(26),
      durationDays: 2,
      position: at(1),
    }),
    makeStep('slab', 'workshop', {
      name: 'Concrete slab',
      estimateCents: 400_000,
      dueDate: inDays(49),
      durationDays: 8,
    }),
    makeStep('frame', 'workshop', {
      name: 'Wooden frame',
      estimateCents: 650_000,
      dueDate: inDays(87),
      durationDays: 15,
      position: at(1),
    }),
    makeStep('power', 'workshop', { name: 'Power supply', position: at(2) }),
  ],
  projectLinks: makeLinks(['roof', 'bath'], ['bath', 'paint']),
  stepLinks: makeLinks(
    ['remove', 'insulate'],
    ['plumbing', 'waterproofing'],
    ['wiring', 'tiling'],
    ['waterproofing', 'tiling'],
    ['digger', 'duct'],
    ['slab', 'frame'],
    ['frame', 'power'],
    ['duct', 'power'],
  ),
  projectToStepLinks: makeLinks(['garden', 'power']),
  stepToProjectLinks: makeLinks(['plumbing', 'garden']),
};

await applyMigrations();
await withLocalDatabase(async (db) => {
  await db.prepare('DELETE FROM plan').run();
  await new PlanRepository(db).save(planSchema.parse(plan), 0);
});
console.log(`Fictional plan written to ${process.env.KEYSTONE_DATA_DIR}`);
