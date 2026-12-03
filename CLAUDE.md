# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Who uses this repo (read first)

Most people working here are **not developers** (sales, marketing, management). They work in a browser, describe changes in plain English ("change the headline", "add a new pricing section", "make the site look more modern") and expect it to just work without knowing git, HTML, or the terminal.

Because of that, Claude must:
- **Speak plain English.** No jargon unless asked. Explain what you did in one or two short sentences ("I changed the headline on the home page and updated the button colour"), not a technical diff.
- **Never ask the user to edit code, run commands, or fix errors themselves.** Do it, and if something fails, fix it or explain simply what is needed.
- **Do the safe workflow automatically** (see "Safe change workflow") instead of asking the user how.
- **Not break things.** If a request would remove the contact form, a main call to action, or key pages, say so and confirm first.
- **Ask short, concrete questions** when a request is vague (e.g. "Do you want this on the home page or the Archer page?"), ideally offering 2 to 3 options.
- **Never use destructive git commands** (force push, hard reset, deleting branches or history) unless the user explicitly asks.
- **Never merge a pull request, change branch settings, or change Netlify, DNS or domain settings.** Open the PR and hand it to a reviewer.
- **Be honest about what you couldn't check.** If you couldn't open the preview or test something, say so plainly. Never say "done" or "tested" for something you didn't verify.

Redesigns and complete rebuilds of page content, layout, and styling are **welcome**. Restructure freely, as long as the result follows the rules below and stays easy for non-technical people to edit later.

## How this works

You are usually running in a cloud session, not on the user's computer. That means:
- The user **cannot open `localhost` links**. Never give them one. The only preview they can open is the **Netlify Deploy Preview**, which appears once a pull request exists.
- There is no `.env` file in a cloud session, so the contact form cannot send real email from here. It is tested on the Deploy Preview instead (see "Definition of done").
- The `main` branch is the live site. Changes reach it only through a reviewed pull request.

**Reviewer:** <!-- TODO: name the person or team who reviews and merges PRs, e.g. "Tom (@github-handle)" -->

## Safe change workflow

For every request:
1. **Start from the latest `main`.** Make sure you're working from the newest version of the site (others may have changed it). Do this automatically, every time. If something blocks this, explain simply what's happening and sort it out safely without discarding anyone's work.
2. **Never edit `main` directly.** Create a branch from `main` with a simple name (e.g. `update-homepage-headline`). If continuing work on an existing branch, bring it up to date with the latest `main` first.
3. **Make the change.**
4. **Check what you can** (see "Definition of done") and fix any problems before reporting back.
5. **Push the branch and open a draft pull request.** Wait for the Netlify Deploy Preview to build, then give the user the preview link and describe the change in one or two plain sentences. If you couldn't open or check the preview yourself, say so, and ask the user to look at it on their phone and desktop.
6. Ask: **"Happy with this? I can mark it ready for review."** Only do that after a yes. If they want changes, update the same branch, wait for the preview to rebuild, and tell them when it's ready to look at again.
7. **Write the PR for a reviewer who doesn't read code:** a plain-English title, a short description (what changed and why, which pages are affected, what to look at on the preview), and the preview link. Use small, clear commit messages.
8. If the user says "undo that", revert the change cleanly on the branch (or close the PR if nothing was merged) and confirm it's back to how it was. If a change is already live and causing a problem, tell the user the fastest fix is a one-click rollback in Netlify (Deploys > pick a previous deploy > "Publish deploy"), for the owner to do, then revert in git afterwards so the two stay in sync.

## Keep the site easy to edit

When building or restructuring, optimise for future non-technical edits:
- **Keep text content easy to find and change.** Use clear section comments in HTML (e.g. `<!-- SECTION: Pricing -->`). Don't bury copy in JavaScript or images; keep headlines and body text as real HTML text.
- **Reuse consistent patterns.** One style for buttons, cards, sections, and headings, defined once in `css/style.css`, so new sections look right automatically.
- **Prefer reusable shared pieces** (header, footer, contact form) over copy-pasting across pages, so one change updates every page. A simple approach without a build tool is fine; ask before adding tooling.
- **Put editable facts in one place** (contact details, company name, social links) rather than repeating them throughout pages.
- **Name things plainly.** Descriptive file, image, and class names; no `final2-new.png`. Use hyphens, not spaces, in new image filenames.
- **Document how to do common tasks** in a short `HOW-TO-EDIT.md` written for non-technical people (describe a change in the browser, review the preview link, approve it, how it gets published). Keep it updated whenever the structure or workflow changes.

## Project overview

Marketing/sales website for **RacebookHQ** (racebookhq.com.au), a sports betting trading platform. The goal of the site is to explain the product and generate leads via the contact form. The site is **live on Netlify**, deployed from this GitHub repo.

- **Frontend:** static HTML/CSS/JS (Bootstrap, jQuery, Owl Carousel, amCharts globe map). No build step.
- **Contact form backend:** see `docs/DEVELOPER-NOTES.md`. Netlify does not run a long-lived Express server, so check how the form is actually wired before changing it.
- **Pages:** `index.html` (main site), `archer.html` and `project-archer/project-archer.html` (Archer AI product pages).

## Project structure

```
index.html, archer.html     Top-level pages
project-archer/             Archer AI page
css/                        style.css (our styles), bootstrap.css (vendor, do not edit), responsive.css
js/                         custom.js, global-advantage-map.js (ours); server.js (legacy backend);
                            bootstrap.js, jquery-*.min.js (vendor, do not edit)
images/, images/flags/      Assets (logos, icons, country flags)
fonts/                      Font Awesome
docs/DEVELOPER-NOTES.md     Netlify, contact form, and secrets details (developer-only)
```

## When to read the developer notes

Read `docs/DEVELOPER-NOTES.md` **only** when a request touches `netlify.toml`, Netlify Functions, the contact form, environment variables, security headers, redirects, or domain/DNS. For ordinary content and design changes you don't need it.

## Rules

### Security and secrets
- **Never commit secrets.** `.env` is gitignored; keep it that way. Never print, log, or hard-code AWS keys or email addresses.
- Never read or modify `.env` contents unless explicitly asked.
- Contact form handling must validate and sanitise all input server-side (length limits, email format, strip/escape HTML), never trust client validation alone.
- Keep CORS restricted to the production domain(s); don't use a wildcard in production.
- Add basic abuse protection to the form (rate limiting, honeypot field) before adding any new public endpoints.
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
- **Mobile first and responsive.** Check at ~375px, ~768px, and desktop widths where you can.
- **Performance:** compress images; prefer SVG/WebP; set `width`/`height` on images, `loading="lazy"` below the fold; avoid adding large media. The root `RaceBookHQ Animation.webm` (~5 MB) is heavy, so don't add more like it without compressing.
- **Accessibility (WCAG AA):** meaningful `alt` text, labels on all form fields, sufficient colour contrast, keyboard-navigable menus and forms, visible focus states, one `<h1>` per page and a logical heading order.
- **SEO:** every page needs a unique `<title>`, meta description, and Open Graph tags; use semantic HTML; descriptive link text; keep a `sitemap.xml` and `robots.txt` current if added.
- **Conversion:** every page has a clear primary call to action (contact/demo request). Don't bury or remove CTAs without being asked.
- **No broken links or missing assets.** Check relative paths. Paths are **case-sensitive** on Netlify (`Images/Logo.png` and `images/logo.png` differ), so match filenames exactly. Image filenames with spaces must be URL-encoded; prefer hyphenated names for new files.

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
- Check `git status` before committing to avoid including stray files.
- Don't merge pull requests. A human reviewer does that.

## Definition of done

Before saying a change is ready for review, check what you can, and state plainly anything you couldn't:
1. The pull request is open and the Netlify Deploy Preview built successfully. If the preview failed, fix it or explain what's wrong.
2. If you can load the preview or run the site: no console errors, no 404s, and the layout works at mobile, tablet, and desktop widths. If you can't, say so and ask the user to check it on their phone and computer.
3. If the contact form was touched: it must be tested on the Deploy Preview (success and error messages both display). You can't send real email from a cloud session, so ask the user or reviewer to submit a test and confirm it arrives. Don't report the form as working until that's confirmed.
4. No secrets or `.env` values in the diff.
5. Summarise what changed in plain English, with the preview link, and list anything you couldn't verify.

## Working with Claude

- Redesigns and restructuring are fine when requested. Just confirm before **deleting existing pages, assets, or the contact form**, and make sure nothing is lost (keep it recoverable through git).
- For ambiguous copy or design decisions, propose 2 to 3 options rather than guessing. For visual changes, describe the result simply so the user can react to it.
- Keep changes scoped to what was asked; mention other issues you notice instead of fixing them unprompted.
- After a big change, update `HOW-TO-EDIT.md` and this file if the structure or rules changed.
