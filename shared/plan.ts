import { z } from 'zod';

/**
 * The data model: single source of truth for the database, the API and the interface.
 *
 * A place holds projects, a project holds steps. Everything is stored flat and refers to its
 * parent by id, so links between steps work the same within a project and across projects.
 */

export const STEP_STATUSES = ['todo', 'in_progress', 'done'] as const;

export const PLACE_COLORS = [
  'clay',
  'moss',
  'ocean',
  'plum',
  'amber',
  'teal',
  'rose',
  'indigo',
] as const;

const idSchema = z.string().min(1);

/** Money is always an integer number of cents. `null` means "not known yet", never zero. */
const amountSchema = z.number().int().nonnegative().nullable();

/** A calendar day such as `2027-01-31`, without time or time zone. */
const dateSchema = z.iso.date().nullable();

/** Top-left corner of a card on its map. */
const positionSchema = z.object({ x: z.number(), y: z.number() });

const placeSchema = z.object({
  id: idSchema,
  name: z.string(),
  notes: z.string(),
  color: z.enum(PLACE_COLORS),
});

const projectSchema = z.object({
  id: idSchema,
  placeId: idSchema,
  name: z.string(),
  notes: z.string(),
  dueDate: dateSchema,
  position: positionSchema,
});

const stepSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  name: z.string(),
  notes: z.string(),
  status: z.enum(STEP_STATUSES),
  estimateCents: amountSchema,
  paidCents: amountSchema,
  dueDate: dateSchema,
  durationDays: z.number().int().positive().nullable(),
  position: positionSchema,
});

/**
 * `blockerId` must be finished before `blockedId` can start. Each combination of projects and steps has its
 * own list: a project and a step may have the same id (`convertToPlace.ts`).
 */
const linkSchema = z.object({ blockerId: idSchema, blockedId: idSchema });

export const planSchema = z
  .object({
    places: z.array(placeSchema).min(1),
    projects: z.array(projectSchema),
    steps: z.array(stepSchema),
    projectLinks: z.array(linkSchema),
    stepLinks: z.array(linkSchema),
    projectToStepLinks: z.array(linkSchema),
    stepToProjectLinks: z.array(linkSchema),
  })
  .refine(
    ({ places, projects }) => projects.every((p) => places.some(({ id }) => id === p.placeId)),
    'Every project must belong to an existing place',
  )
  .refine(
    ({ projects, steps }) => steps.every((s) => projects.some(({ id }) => id === s.projectId)),
    'Every step must belong to an existing project',
  );

export const SCHEMA_VERSION = 3;

/** `revision` increases on every save, so a stale tab cannot overwrite newer data. */
export const storedPlanSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  revision: z.number().int().nonnegative(),
  plan: planSchema,
});

export type StepStatus = (typeof STEP_STATUSES)[number];
export type PlaceColor = (typeof PLACE_COLORS)[number];
export type Position = z.infer<typeof positionSchema>;
export type Place = z.infer<typeof placeSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Step = z.infer<typeof stepSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Plan = z.infer<typeof planSchema>;
export type StoredPlan = z.infer<typeof storedPlanSchema>;

export function toStoredPlan(plan: Plan, revision: number): StoredPlan {
  return { schemaVersion: SCHEMA_VERSION, revision, plan };
}

export const INITIAL_PLAN: Plan = {
  places: [
    { id: 'house', name: 'House', notes: '', color: 'clay' },
    { id: 'land', name: 'Land', notes: '', color: 'moss' },
  ],
  projects: [],
  steps: [],
  projectLinks: [],
  stepLinks: [],
  projectToStepLinks: [],
  stepToProjectLinks: [],
};

/** Whether two plans hold the very same items. Operations keep those they do not change. */
export function hasSameItems(a: Plan, b: Plan): boolean {
  const lists: (keyof Plan)[] = [
    'places',
    'projects',
    'steps',
    'projectLinks',
    'stepLinks',
    'projectToStepLinks',
    'stepToProjectLinks',
  ];
  return lists.every(
    (list) => a[list].length === b[list].length && a[list].every((item, i) => item === b[list][i]),
  );
}

export function stepsOf(plan: Plan, projectId: string): Step[] {
  return plan.steps.filter((step) => step.projectId === projectId);
}
