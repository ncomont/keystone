import type { D1Database } from '@cloudflare/workers-types';
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { SCHEMA_VERSION } from '../shared/plan.ts';
import { makePlan, makeProject } from '../shared/testing.ts';
import { handleRequest } from './app.ts';
import { PlanRepository } from './planRepository.ts';
import { createTestDatabase } from './testing.ts';

const plan = makePlan({ projects: [makeProject('roof')] });
const OLD_VERSION = SCHEMA_VERSION - 1;

let db: D1Database;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ db, dispose } = await createTestDatabase());
});
afterAll(() => dispose());
beforeEach(() => db.prepare('DELETE FROM plan').run());
afterEach(() => vi.restoreAllMocks());

function send(init?: RequestInit) {
  return handleRequest(new Request('http://localhost/api/plan', init), new PlanRepository(db));
}

function save(content: object) {
  const body = JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...content });
  return send({ method: 'PUT', body });
}

async function load() {
  return (await send()).json();
}

function store(schemaVersion: number, content: string) {
  return db
    .prepare('INSERT INTO plan (id, schema_version, revision, content) VALUES (1, ?, 7, ?)')
    .bind(schemaVersion, content)
    .run();
}

test('starts empty, then returns what was saved', async () => {
  expect((await load()).plan.projects).toEqual([]);
  expect((await save({ revision: 0, plan })).status).toBe(200);
  expect(await load()).toEqual({ schemaVersion: SCHEMA_VERSION, revision: 1, plan });
});

test('refuses to overwrite a newer revision', async () => {
  await save({ revision: 0, plan });
  expect((await save({ revision: 0, plan: makePlan({}) })).status).toBe(409);
  expect((await load()).plan).toEqual(plan);
});

test('accepts only one of two simultaneous saves', async () => {
  await save({ revision: 0, plan });
  const responses = await Promise.all([save({ revision: 1, plan }), save({ revision: 1, plan })]);
  expect(responses.map(({ status }) => status).sort()).toEqual([200, 409]);
});

test('refuses invalid data', async () => {
  expect((await save({ revision: 0, plan: { projects: 'none' } })).status).toBe(400);
  expect((await send({ method: 'PUT', body: 'damaged' })).status).toBe(400);
});

test('asks a tab from before an update to reload, whatever its plan looks like', async () => {
  const response = await save({ schemaVersion: OLD_VERSION, revision: 0, plan: {} });
  expect(response.status).toBe(409);
});

test('never replaces an unreadable plan', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await store(SCHEMA_VERSION, 'damaged');
  expect((await send()).status).toBe(500);
  expect((await save({ revision: 0, plan })).status).toBe(409);
});

test('upgrades an older plan once', async () => {
  await store(OLD_VERSION, '{"old":true}');
  const upgrade = vi.fn(() => plan);
  const upgraded = { schemaVersion: SCHEMA_VERSION, revision: 8, plan };
  expect(await new PlanRepository(db, upgrade).load()).toEqual(upgraded);
  expect(upgrade).toHaveBeenCalledWith({ old: true }, OLD_VERSION);
  expect(await load()).toEqual(upgraded);
});

test('upgrades once when two tabs open together', async () => {
  await store(OLD_VERSION, '{"old":true}');
  const repository = new PlanRepository(db, () => plan);
  const loaded = await Promise.all([repository.load(), repository.load()]);
  expect(loaded.map(({ revision }) => revision)).toEqual([8, 8]);
});

test('leaves an older plan untouched when it cannot be upgraded', async () => {
  await store(OLD_VERSION, '{"old":true}');
  const failing = () => {
    throw new Error('no upgrade');
  };
  await expect(new PlanRepository(db, failing).load()).rejects.toThrow('no upgrade');
  const row = await db.prepare('SELECT schema_version, revision, content FROM plan').first();
  expect(row).toEqual({ schema_version: OLD_VERSION, revision: 7, content: '{"old":true}' });
});
