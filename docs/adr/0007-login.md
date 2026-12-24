# 0007: Login

## Context

Online, anyone could open the app. There is a single user, who wants something simple that is not easy to
brute-force.

## Decisions

- **Cloudflare Access, with a code sent by email.** There is no password to guess, share or leak, and no
  login code to maintain. The same account can protect other projects.
- **The app checks it too** (`server/access.ts`): it verifies the signature of the token that Access adds to
  each request. A mistake in the settings of Access can then show an empty interface, never the plan.
- **Refuse by default.** Only the local version turns the check off, and it gets no public address.
- **Allowed addresses are set at Cloudflare**, not in this repository.

Rejected: our own page with a password. It would need limits on attempts, sessions and a way to change the
password, all to be maintained.

## Setup

With the `cf` tool. For another project of the same account, start at step 3:

1. Create a Cloudflare account and open **Zero Trust** once, with the free plan. It asks for a means of
   payment, without charging it.
2. `npx cf auth login`.
3. `npx cf d1 create --name <app> --primary-location-hint weur`, then create
   `deployment.local.json` with `databaseId`, and `accessTeamDomain` and `accessAudience` left empty (`""`).
4. `npm run deploy`. The app is online, and refuses every request.
5. Once per account: `npx cf zero-trust identity-providers create`, of type `onetimepin`, and
   `npx cf zero-trust organization edit --session-duration 720h` for sessions of 30 days.
6. `npx cf zero-trust access applications create`, with a destination of type `worker` holding the id given by
   `npx cf workers list`, `allowed_idps` set to the code by email only, and a policy that allows the
   user's `email`. **Never allow the email domain**: with a public provider, that lets in all of its users.
7. Set `accessTeamDomain` and `accessAudience` in `deployment.local.json`, then `npm run deploy`
   again.
8. Without a session, every address must answer 302, and `/api/plan` 401 with `X-Requested-With`.

To let someone else in, add their address to the policy of the application, in Zero Trust.

## Consequences

- Access must be set up for the app to work online at all.
- Files of the interface are only protected by Access itself. They contain no data.
- Whoever gets into the Cloudflare account gets everything: it needs two-factor authentication.
