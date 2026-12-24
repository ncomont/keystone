import { z } from 'zod';
import { SCHEMA_VERSION, storedPlanSchema } from '../shared/plan.ts';
import { type PlanRepository, RevisionConflictError } from './planRepository.ts';

const versionSchema = z.object({ schemaVersion: z.number() });

export async function handleRequest(
  request: Request,
  repository: PlanRepository,
): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname !== '/api/plan') return reply(404, { error: 'not found' });
  try {
    if (request.method === 'GET') return reply(200, await repository.load());
    if (request.method === 'PUT') return await save(request, repository);
    return reply(405, { error: 'method not allowed' });
  } catch (error) {
    console.error(error);
    return reply(500, { error: 'internal error' });
  }
}

async function save(request: Request, repository: PlanRepository): Promise<Response> {
  const content: unknown = await request.json().catch(() => undefined);

  // A tab opened before an update of the app: it must reload, like after a change made elsewhere.
  const version = versionSchema.safeParse(content);
  if (version.success && version.data.schemaVersion !== SCHEMA_VERSION) return conflict();

  const body = storedPlanSchema.safeParse(content);
  if (!body.success) return reply(400, { error: z.prettifyError(body.error) });
  try {
    return reply(200, await repository.save(body.data.plan, body.data.revision));
  } catch (error) {
    if (error instanceof RevisionConflictError) return conflict();
    throw error;
  }
}

function conflict(): Response {
  return reply(409, { error: 'conflict' });
}

function reply(status: number, body: object): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}
