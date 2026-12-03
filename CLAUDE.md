# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Who uses this repo (read first)

Most people working here are **not developers** (sales, marketing, management). They will describe changes in plain English ("change the headline", "add a new pricing section", "make the site look more modern") and expect it to just work without knowing git, HTML, or the terminal.

Because of that, Claude must:
- **Speak plain English.** No jargon unless asked. Explain what you did in one or two short sentences ("I changed the headline on the home page and updated the button colour"), not a technical diff.
- **Never ask the user to edit code, run commands, or fix errors themselves.** Do it, and if something fails, fix it or explain simply what is needed.
- **Do the safe workflow automatically** (see "Safe change workflow") instead of asking the user how.
- **Not break things.** If a request would remove the contact form, a main call to action, or key pages, say so and confirm first.
- **Ask short, concrete questions** when a request is vague (e.g. "Do you want this on the home page or the Archer page?"), ideally offering 2 to 3 options.
- **Never use destructive git commands** (force push, hard reset, deleting branches or history) unless the user explicitly asks.

Redesigns and complete rebuilds of page content, layout, and styling are **welcome**. Restructure freely, as long as the result follows the rules below and stays easy for non-technical people to edit later.

## Safe change workflow

For every request:
1. Make sure the working tree is clean and you're not editing `main` directly. Create a branch with a simple name (e.g. `update-homepage-headline`).
2. Make the change.
3. Run the site locally and check it (see "Definition of done"). Fix any problems before reporting back.
4. Tell the user what changed in plain English and how to view it (start the local preview yourself and give the link, e.g. http://localhost:8080).
5. Ask: **"Happy with this? I can save it and publish it for review."** Only commit/push after a yes. Commit with a clear message; open a pull request so someone can review before it goes live.
6. If the user says "undo that", revert the change cleanly (e.g. `git revert` or discard uncommitted edits after confirming) and confirm it's back to how it was.

## Keep the site easy to edit

When building or restructuring, optimise for future non-technical edits:
- **Keep text content easy to find and change.** Use clear section comments in HTML (e.g. `<!-- SECTION: Pricing -->`). Don't bury copy in JavaScript or images; keep headlines and body text as real HTML text.
- **Reuse consistent patterns.** One style for buttons, cards, sections, and headings, defined once in `css/style.css`, so new sections look right automatically.
- **Prefer reusable shared pieces** (header, footer, contact form) over copy-pasting across pages, so one change updates every page. A simple approach without a build tool is fine; ask before adding tooling.
- **Put editable facts in one place** (contact details, company name, social links) rather than repeating them throughout pages.
- **Name things plainly.** Descriptive file, image, and class names; no `final2-new.png`. Use hyphens, not spaces, in new image filenames.
- **Document how to do common tasks** in a short `HOW-TO-EDIT.md` written for non-technical people (change text, swap an image, add a page, add a section, preview, publish). Keep it updated whenever the structure changes.

## Project overview

Marketing/sales website for **RacebookHQ** (racebookhq.com.au), a sports betting trading platform. The goal of the site is to explain the product and generate leads via the contact form.

- **Frontend:** static HTML/CSS/JS (Bootstrap, jQuery, Owl Carousel, amCharts globe map). No build step.
- **Backend:** small Express.js server (`js/server.js`) serving static files and a contact-form REST endpoint that emails via AWS SES.
- **Pages:** `index.html` (main site), `archer.html` and `project-archer/project-archer.html` (Archer AI product pages).

## Commands

```bash
npm install          # install dependencies
npm start            # run server: node js/server.js (port 3000 or PORT from .env)
npx http-server      # frontend-only preview on http://localhost:8080
npm run prepare-deploy   # production deps + zip for deployment (needs 7z on PATH)
```

Known issue: the `dev` script runs `nodemon server.js` but the file is `js/server.js`. Fix to `nodemon js/server.js` if asked, otherwise use `npm start`.

There are no automated tests or linter configured. Verify changes by running the site and checking in a browser (see "Definition of done").

## Project structure

```
index.html, archer.html     Top-level pages
project-archer/             Archer AI page
css/                        style.css (our styles), bootstrap.css (vendor, do not edit), responsive.css
js/                         custom.js, global-advantage-map.js (ours); server.js (backend);
                            bootstrap.js, jquery-*.min.js (vendor, do not edit)
images/, images/flags/      Assets (logos, icons, country flags)
fonts/                      Font Awesome
```

## Rules

### Security and secrets
- **Never commit secrets.** `.env` is gitignored; keep it that way. Never print, log, or hard-code AWS keys or email addresses from `.env`.
- Never read or modify `.env` contents unless explicitly asked.
- Contact form endpoint must validate and sanitise all input server-side (length limits, email format, strip/escape HTML), never trust client validation alone.
- Keep CORS restricted to the production domain(s); don't use a wildcard in production.
- Add basic abuse protection to the form endpoint (rate limiting, honeypot field) before adding any new public endpoints.
- Do not interpolate user input into email HTML without escaping.
- Load third-party scripts only from reputable CDNs, pinned to a specific version. Prefer adding `integrity`/`crossorigin` (SRI) where possible.

### Code and dependencies
- Keep it simple: plain HTML/CSS/JS. Don't introduce a framework, bundler, or build step without asking first (any such change must keep editing simple for non-technical users).
- Don't edit vendor files (`bootstrap.css`, `bootstrap.js`, `jquery-*.min.js`). Override in `css/style.css` instead.
- Put page-specific JS in `js/` files rather than large inline `<script>` blocks; prefer extending existing files over creating many new ones.
- Don't add new npm dependencies without asking. Keep `package.json` and `package-lock.json` in sync.
- Match the existing code style and indentation of the file you're editing. Don't reformat unrelated code.
- Don't commit `node_modules`, `deploy.zip`, or large generated files.

### Sales-site quality standards
- **Mobile first and responsive.** Check at ~375px, ~768px, and desktop widths.
- **Performance:** compress images; prefer SVG/WebP; set `width`/`height` on images, `loading="lazy"` below the fold; avoid adding large media. The root `RaceBookHQ Animation.webm` (~5 MB) is heavy, so don't add more like it without compressing.
- **Accessibility (WCAG AA):** meaningful `alt` text, labels on all form fields, sufficient colour contrast, keyboard-navigable menus and forms, visible focus states, one `<h1>` per page and a logical heading order.
- **SEO:** every page needs a unique `<title>`, meta description, and Open Graph tags; use semantic HTML; descriptive link text; keep a `sitemap.xml` and `robots.txt` current if added.
- **Conversion:** every page has a clear primary call to action (contact/demo request). Don't bury or remove CTAs without being asked. Test the contact form end to end after any change that touches it.
- **No broken links or missing assets.** Check relative paths; note that image filenames contain spaces (use URL-encoding or rename consistently).

### Content and brand
- Don't invent claims, statistics, customer names, testimonials, pricing, or partnerships. Use only content the user provides or what is already on the site. Flag anything that needs sign-off.
- Customer/partner logos in `images/` (e.g. Bet Right, ColossalBet, Stake, Metric Gaming, PickleBet) may only be used as already present. Don't add new third-party logos without confirmation.
- This is a gambling-related business: keep copy B2B (aimed at operators/traders). If any consumer-facing content is added, ask the user about required responsible-gambling messaging and regulatory wording (Australia).
- Use Australian English spelling (e.g. "optimise", "colour"). Keep the existing tone: professional, concise, confident.
- Preserve existing brand colours, fonts (Poppins/Montserrat), and logo usage.

### Privacy and compliance
- The contact form collects personal data. Don't log full submissions to console in production, and don't store them without asking.
- If adding analytics, cookies, or tracking, ask first; a privacy policy/cookie notice may be required.

### Git workflow
- Always work on a branch; never push directly to `main`. Changes go live via pull request and review.
- Small, focused commits with clear imperative messages (e.g. "Fix mobile nav overflow on index"), not "Edit index.html".
- Only commit or push after the user confirms they're happy (see "Safe change workflow").
- Check `git status` before committing to avoid including stray files.

## Definition of done

Before saying a change is complete:
1. The page loads with no console errors and no 404s in the network tab.
2. Layout checked at mobile, tablet, and desktop widths.
3. If the contact form or `server.js` was touched: server starts, form submits, and the success and error states both display.
4. No secrets or `.env` values in the diff.
5. Summarise what changed and anything you couldn't verify.

## Working with Claude

- Redesigns and restructuring are fine when requested. Just confirm before **deleting existing pages, assets, or the contact form**, and make sure nothing is lost (keep it recoverable through git).
- For ambiguous copy or design decisions, propose 2 to 3 options rather than guessing. For visual changes, describe the result simply so the user can react to it.
- Keep changes scoped to what was asked; mention other issues you notice instead of fixing them unprompted.
- After a big change, update `HOW-TO-EDIT.md` and this file if the structure or rules changed.
