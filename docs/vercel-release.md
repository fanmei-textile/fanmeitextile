# Vercel production release gate

This branch does not enable paid usage or publish a production deployment. Keep main automatic deployment disabled and retain the previous Vercel deployment as the rollback target. No DNS change is required.

1. Review the PR and validate job, including the Next.js build, database tests and browser checks. Confirm the deployment tree matches the reviewed tree.
2. Use the fanmei-textile project only. Confirm an approved commercial plan before publishing. In Production set the production Supabase URL and server key, unique IP salt, separate admin and scheduler secrets, verified sender and Resend sending key, and the production Turnstile pair. Limit the allowed origin to https://www.fanmeitextile.com. Do not copy Preview database, challenge or test recipient settings. Do not enable Netlify flags on Vercel.
3. After plan approval, merge the following JSON property into vercel.json in a reviewed change. Retain git.deploymentEnabled. Confirm the project's schedule support and ensure the primary domain is www. GET requires a dedicated CRON_SECRET of at least 32 random characters, distinct from the administrator token. Never supply it in a query string.

```json
{
  "schedules": {
    "retry-inquiry-notifications": {
      "schedule": "*/5 * * * *",
      "path": "/api/admin/retry-notifications",
      "requestMethod": "GET"
    }
  }
}
```

4. Coordinate a single production retry worker. Pause the Netlify retry schedule during the handoff and restore it if Vercel scheduling fails. Verify the Vercel scheduled call is authenticated, reaches the route directly without a redirect and updates a tagged test notification. Do not disable the current worker in preparation.
5. Promote manually only with release approval. Verify the public canonical host and a tagged real Turnstile inquiry through production storage and inbox. Restore the previous deployment and previous worker if any core check fails. Reconcile saved submissions before retrying.

The local browser tests intentionally have no live service credentials. They test that an unavailable backend cannot report success.
