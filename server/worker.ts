import type { D1Database } from '@cloudflare/workers-types';
import { isSignedIn } from './access.ts';
import { handleRequest } from './app.ts';
import { PlanRepository } from './planRepository.ts';

interface Env {
  DB: D1Database;
  /** `none` on the owner's computer only. Anything else requires to be signed in. */
  LOGIN: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUDIENCE: string;
}

/** Entry point on Cloudflare Workers. It only receives `/api`: files are served before it. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const access = { teamDomain: env.ACCESS_TEAM_DOMAIN, audience: env.ACCESS_AUDIENCE };
    if (env.LOGIN !== 'none' && !(await isSignedIn(request, access))) {
      return Response.json({ error: 'not signed in' }, { status: 401 });
    }
    return handleRequest(request, new PlanRepository(env.DB));
  },
};
