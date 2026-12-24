import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

const deploymentSchema = z.object({
  databaseId: z.string(),
  /** Such as `my-team.cloudflareaccess.com`. */
  accessTeamDomain: z.string(),
  /** The "Application Audience (AUD) Tag" of the Access application. */
  accessAudience: z.string(),
});

/**
 * Where the online app is. Kept out of Git, in `deployment.local.json`: nothing in it gives access to
 * anything, but it belongs to one person's account. Who may sign in is set at Cloudflare. While a value
 * is empty, the online app refuses every request.
 */
export const DEPLOYMENT = load(join(process.cwd(), 'deployment.local.json'));

function load(file: string): z.infer<typeof deploymentSchema> {
  if (!existsSync(file)) return { databaseId: '', accessTeamDomain: '', accessAudience: '' };
  return deploymentSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
}
