import { createRemoteJWKSet, type JWTVerifyGetKey, jwtVerify } from 'jose';

export interface AccessSettings {
  teamDomain: string;
  audience: string;
}

let remoteKeys: JWTVerifyGetKey | undefined;

/**
 * Whether the request went through Cloudflare Access, which stands in front of the app and asks to
 * sign in. Checked here too, so that a mistake in the settings of Access cannot expose the plan.
 */
export async function isSignedIn(
  request: Request,
  { teamDomain, audience }: AccessSettings,
  keys?: JWTVerifyGetKey,
): Promise<boolean> {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !teamDomain || !audience) return false;

  const issuer = `https://${teamDomain}`;
  // Kept between requests, to fetch the keys of Cloudflare only once in a while.
  remoteKeys ??= createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
  try {
    await jwtVerify(token, keys ?? remoteKeys, { issuer, audience, algorithms: ['RS256'] });
    return true;
  } catch (error) {
    console.warn('Access token refused:', error);
    return false;
  }
}
