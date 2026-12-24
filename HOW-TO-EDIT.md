# How to edit the RacebookHQ website

You don't need to know code. Open a Claude Code session on this repository and describe the change in plain English, for example:

- "Change the headline on the home page to …"
- "Update the price of each feed to £4,500"
- "Add a new testimonial from …"

## What happens next

1. Claude makes the change on a separate copy (a "branch"), never on the live site.
2. Claude opens a pull request, and Netlify builds a **preview link** of the site with your change.
3. Open the preview on your phone and computer. Ask for tweaks if needed.
4. When you're happy, say so. A reviewer approves the pull request and the change goes live.

## Where things live

- **Home page (Racing Feeds):** `index.html`. Each part of the page starts with a comment like `<!-- SECTION: Pricing -->`, so it's easy to find.
- **Feeds and MTS landing pages:** `apis.html` and `mts.html`. Same form and notes as the ICE page.
- **ICE Barcelona page:** `ice.html`. It uses the same contact form; the lead note in Pipedrive says which page it came from. Prices are written on this page too.
- **Feed prices in the "Build your racing stack" calculator:** at the top of `js/racing-feeds.js` (per-feed price, bundle price and currency). The prices written in the page text are in `index.html`, so change both.
- **Spacing between sections, card padding and the big section titles ("Products", "Pricing" …):** set once in `css/racing-feeds.css` under "Shared layout", so every section stays consistent on phone and desktop.
- **Top menu:** the links are in `index.html` (SECTION: Top navigation). On phones they fold into a "Menu" button.
- **Compare section:** one card per capability in `index.html` (SECTION: Compare against the field). The big line is RBHQ, the small line underneath is the typical supplier.
- **Integration options (iFrame, No Host, Full integration):** three cards in `index.html` (SECTION: Integration). Each card has a name, a short description and a "Typical go-live" time.
- **Contact form:** the form is in `index.html` (SECTION: Contact form). Each enquiry is emailed to the team and also added to **Pipedrive** as a lead in the Leads Inbox (with the person, their company, and a note of what they're interested in). The Pipedrive key is stored in Netlify's environment variables as `PIPEDRIVE_API_TOKEN`, never in the site's files.
- **Enquiry tracking:** the pricing "Get started" button (marked `data-track="get-started-pricing"`) sends a `get_started_click` event, and the contact form sends a `generate_lead` event only when the site accepts an enquiry. Both are sent straight to the Google tag (GA4 ID `G-ELDBL5LJNB`, set as `GA4_ID` in `js/racing-feeds.js`) and only if the visitor accepted cookies; nothing is sent or queued otherwise. No names, emails or free text are sent. Nothing needs setting up in Tag Manager for these two events.
- **Race Day Control page:** `race-day-control.html`. It has its own copy and contact form (lead source "Race Day Control page") and is linked from the home page and `apis.html`. The prices on it are written in the text, so update them there too if the feed price changes.
- **Archer AI pages:** `archer.html` and `project-archer/project-archer.html`.
- **Customer and partner logos:** `images/logos/`.
- **Cookie banner, Google Tag Manager and LinkedIn Insight Tag:** one shared file, `js/cookie-consent.js`, used on every page. The banner wording, the Tag Manager ID (`GTM-WM99CWH8`) and the LinkedIn partner ID (`10591012`) are at the top of that file. Google and LinkedIn tags only load after a visitor clicks "Accept". Tags themselves (Google Analytics, conversions and so on) are managed in your Google Tag Manager account, not in the website files. If you change what Google tools you use, ask for the "Cookies" section of `privacy.html` to be updated too.

## If something goes wrong

Ask Claude to "undo that". If a broken change is already live, the site owner can roll back in one click in Netlify (Deploys → pick an earlier deploy → "Publish deploy").
