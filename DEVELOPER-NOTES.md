# Developer notes (Netlify, contact form, secrets)

Read this only when a request touches `netlify.toml`, Netlify Functions, the contact form, environment variables, security headers, redirects, or domain/DNS. Ordinary content and design changes don't need it. The plain-English rules in `CLAUDE.md` still apply.

## Commands

```bash
npm install              # install dependencies
npm start                # run legacy Express server: node js/server.js (port 3000 or PORT from .env)
npx http-server          # frontend-only static preview on http://localhost:8080
npx netlify dev          # run the site and Netlify Functions together locally (Netlify CLI)
npm run prepare-deploy   # legacy: production deps + zip for the old server-style deployment (needs 7z)
```

Known issue: the `dev` script runs `nodemon server.js` but the file is `js/server.js`. Fix to `nodemon js/server.js` if asked, otherwise use `npm start`.

There are no automated tests or linter. These commands are for checking things inside the working session only. A non-technical user can't open localhost links, so the Deploy Preview is how they review changes.

## How deploys work

- **`main` = live site.** Netlify auto-deploys production whenever `main` changes, so nothing reaches `main` except through a reviewed pull request (enforce this with GitHub branch protection).
- **Every pull request gets a Deploy Preview** (e.g. `deploy-preview-12--site.netlify.app`). Give the user that link after opening a PR.
- **Rollback is one click** in Netlify (Deploys > previous deploy > "Publish deploy"). The site owner does this, then the change is reverted in git so the two stay in sync.
- Never deploy by dragging folders into Netlify or running `netlify deploy --prod` from a machine. Git is the single source of truth.

## Configuration lives in `netlify.toml`

Keep all Netlify settings in `netlify.toml` at the repo root, not only in the dashboard, so they're reviewed and versioned. It should define:
- `[build]` with `publish` (the folder served; `.` for this repo today) and `functions = "netlify/functions"`.
- `[[redirects]]` for old URLs and friendly paths (e.g. `/archer` to `/archer.html`), and a custom 404 page.
- `[[headers]]` for security headers (`X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, a sensible `Content-Security-Policy`) and long cache lifetimes for `/images/*`, `/fonts/*`, `/css/*`, `/js/*`. The CSP must allow the CDNs already in use (amCharts, Google Fonts, cdnjs); test the site after changing it.
- Don't change `netlify.toml` casually: a typo can break every deploy. Preview it on a PR first.

## Contact form and backend

- The Express server in `js/server.js` does **not run on Netlify**. Before changing the form, **check how it is actually wired today** (look for `netlify/functions/`, a form `action`/`fetch` URL, or Netlify Forms attributes) and ask the user or reviewer if it's unclear.
- The form should run as a **Netlify Function** (e.g. `netlify/functions/contact.js`) that sends email via AWS SES, or use **Netlify Forms** (simpler, built-in spam filtering, but SES isn't used). Ask which is preferred before migrating.
- If using a function: reuse the same validation and escaping rules as in `CLAUDE.md`, keep the SES logic, and point the form at `/.netlify/functions/contact` (or an `/api/contact` redirect in `netlify.toml`). Keep `js/server.js` until the function is verified on a Deploy Preview, then remove it only after confirming with the user.
- Functions don't run under plain `http-server`. Test the form on the Deploy Preview, or locally with `npx netlify dev`.
- The `prepare-deploy` zip script is for the old server-style deployment. Don't delete it without checking with the user.

## Environment variables and secrets

- Secrets (AWS keys, `SENDER_EMAIL`, `RECIPIENT_EMAIL`) live in **Netlify > Site configuration > Environment variables**, never in the repo. `.env` is for local use only and stays gitignored. Cloud sessions have no `.env`.
- Use a dedicated, least-privilege AWS IAM user that can only send email via SES. Use separate values for Deploy Previews vs Production if test submissions shouldn't email real recipients.
- If a new variable is needed, tell the user plainly which name to add in Netlify and what to put in it. Don't ask them to guess.
- Netlify scans builds for leaked secrets; if a build fails for that reason, rotate the exposed key rather than just hiding it.

## Domain, HTTPS and DNS

- The custom domain (racebookhq.com.au) and HTTPS certificates are managed in Netlify > Domain management. Don't change DNS records or domain settings; hand that to the domain owner with exact steps.
- Redirect `www` to the primary domain (or vice versa) consistently, and always serve over HTTPS.

## Netlify-specific quality checks

- Paths are case-sensitive on Netlify (Linux). A common cause of "works locally, broken live" is a filename case mismatch.
- Keep within build limits: the free plan has monthly build-minute and bandwidth limits. Avoid committing large media (compress the `.webm`) and avoid unnecessary rebuilds.
- Don't commit `node_modules` or `deploy.zip`; Netlify installs dependencies itself from `package.json`.
- After a deploy, confirm the Deploy Preview or live site shows no 404s or console errors before telling the user it's done.
