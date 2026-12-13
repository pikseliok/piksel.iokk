# Peaksel admin publisher

This standalone Cloudflare Worker publishes question packages to the public
GitHub repository. Package content is stored in GitHub; notifications and
event announcements use the private Cloudflare KV binding. Canonical package
JSON, the generated package page, the package catalog, and search/author data
are published together in one GitHub commit.

Community-submitted packages are stored as canonical CMS packages and appear
in the admin management list for review and editing. Legacy package pages
without canonical package data are left unchanged and are not editable from
this panel; importing them is a separate migration.

Packages created here use the same `/paket.css` design as the existing package
pages. Only Xəmsə and Fərdi Oyun packages render topic navigation. A package
creator name is required for new packages; the Instagram handle is optional and
is rendered as a `/username` link.
Community package submissions validate sign-in sessions through the
`ACCOUNT_API` service binding, which targets the `piksel-nhn` Worker.

## Notifications and announcements

Notifications are stored in the private Cloudflare KV namespace bound as
`NOTIFICATIONS`. The authenticated admin API can read drafts; the public
notification endpoint returns active notifications only. Notification drafts
are not committed to the public repository. An optional HTTPS image URL is
rendered beside the message. Browser notifications require the user's profile
setting and browser permission; while the site is open, the homepage checks for
new notifications once per minute.

Player/team ads in the announcements editor still use the existing Google Apps
Script endpoint used by `elanlar.html`. Editing one creates its updated
replacement in the same Sheet and then removes the old row. The Apps Script
project itself is external to this repository.

Oyun, yarış, and turnir announcements are stored under a separate key in the
same private `NOTIFICATIONS` KV namespace. The admin API can manage drafts;
`/api/public/announcement-events` publishes active items only. Their optional
HTTPS photo/afişa URL, description, date, location, participation fee, author,
and contact details are rendered on `elanlar.html`.

## Required configuration

1. Create a Google OAuth Web client. Add the deployed site origin
   (`https://peaksel.az` and, if used, `https://www.peaksel.az`) to its
   authorized JavaScript origins.
2. Set `GOOGLE_CLIENT_ID` in the Worker and the same public client ID in
   `admin/config.js`. If the admin login uses more than one Google OAuth
   client, add the other client IDs as a comma-separated `GOOGLE_CLIENT_IDS`
   Worker variable. Every account must still be listed in `ADMIN_EMAILS`.
3. Configure the GitHub OAuth-less fine-grained personal access token with
   read/write access to repository contents for `pikseliok/piksel.iokk`.
4. Create a Cloudflare KV namespace and add the returned ID to the
   `NOTIFICATIONS` binding in `wrangler.jsonc`:

   ```powershell
   npx.cmd wrangler kv namespace create peaksel-admin-notifications
   ```

5. Install Wrangler locally, then from this directory run:

   ```powershell
   npx.cmd wrangler secret put GITHUB_TOKEN
   npx.cmd wrangler secret put ADMIN_EMAILS
   npx.cmd wrangler deploy --keep-vars
   ```

   Enter the token and comma-separated admin email allowlist only at Wrangler's
   secure prompts. Do not put either value in source files or browser code.
6. After deployment, set `apiBaseUrl` in `admin/config.js` to the Worker
   `workers.dev` URL. The Worker allows only the configured site origins.
7. Publish the repository changes so `/admin/` and its assets are hosted by the
   existing static-site deployment.

The Worker uses GitHub's tree/commit APIs and rejects a concurrent branch
update rather than overwriting it. If that happens, reload the admin page and
retry. A package slug may not overwrite a pre-existing non-CMS HTML page.

## Package format

Packages use `sections -> groups -> questions`. Xəmsə groups represent topics;
each topic must have an author and exactly five questions. Fərdi Oyun groups
also represent topics. NHN and Breyn Rinq groups are question blocks, not
topics. Other formats may use optional group/question authors. Rich text is supported in question,
answer, comment, source, and acceptance-criteria fields; the generated viewer
sanitizes markup before displaying it.

## Checks

Run the Worker validation tests with `node --test test/validation.test.js` from
this directory. The tests do not require Cloudflare or GitHub credentials.
