# Tutorlane · marketing website & owner dashboard

This is the sales website for tutor management software, **not** a production tutor/student application. Tutorlane is a working brand. The custom 3D hero is made from SVG and CSS perspective; the interactive product tour uses fictional records in memory. No action in the tour takes money, changes real student records or sends reminders.

## Open the website and sign in

1. Open the running website. Use **Owner sign-in** in the footer or visit **`/admin`** on the same site.
2. For first-time setup, copy the one-time code from the **private `owner-setup.txt`** file. It is in the project workspace by default, or inside `DATA_DIR` when that environment variable is set. **Do not publish, share or commit this file.** It is not available through a web URL.
3. Enter your sign-in email and a password of 12 or more characters. Save the password in a password manager. The server invalidates the code and removes the file on activation. There is one owner account, with no default password.
4. If an embedded preview blocks the sign-in cookie, open the website in its own browser tab and visit `/admin` there. The login cookie is HTTP-only and lasts 12 hours. Use **Account** to change credentials. Saving account changes signs out other sessions.

The source ZIP contains no accounts, enquiry records or setup codes. A new installation generates its own code. The preview is not your permanent hosting: edits and leads are stored by the running server, not copied into the downloadable source.

## Configure before going live

Each edit screen has a **Save & publish** button. Changes apply to new page loads without a rebuild. Click **View site** to verify them. Use the launch checklist as a guide, not as a substitute for business or legal review.

| Owner area | What to do |
| --- | --- |
| **Brand & contact** | Verify your brand and legal entity, upload a square symbol, enter your official email, international WhatsApp number (including country code), social URLs, HTTPS domain and SEO copy. Test the actual WhatsApp link and number before launch. Blank channels are hidden. Setting the domain here does not configure DNS or hosting. |
| **Plans & pricing** | Edit each of Basic, Professional and Growth. Include currency with each price. A published price requires a billing period, setup charge (or confirmed absence), included features and conditions such as taxes, limits or renewal. Until supplied, prices are on request. Update or remove the introductory quotation note as appropriate. Only enable a recommendation when it is justified. |
| **Page content** | Review the headline, comparisons, six product features, three setup steps, benefits, company story and closing copy. The hero and tour are illustrative, not connected to a tutor application. Check them against the real product. |
| **FAQs** | Set actual support, upgrade, technical, privacy and subscription answers. Add, reorder and remove questions. |
| **Legal pages** | Replace drafts with terms reviewed for your business and hosting arrangements. Include actual retention, sharing, rights, support, payment, refund and cancellation rules. Edit, preview, confirm review and publish each page. Drafts are visible and clearly labelled but excluded from indexing and the sitemap. Text edits reset the review checkbox. |

The site does **not** invent plan benefits or customer claims. The four policy drafts are starting points, not legal advice. Review the brand name, imagery and rights before launch. The editorial classroom image and sample portraits are AI-generated illustrations, not customer endorsements or staff profiles.

## Handle an enquiry

- **Enquiries** receives demo, pricing, contact and support forms. A success message means the server saved the record to SQLite. The website inbox is the backend; no separate CRM or SMTP account is required, and no email is sent automatically. Refresh the inbox or leave it open for periodic refreshes.
- Filter, search, open a record and reach the person using the email or phone links. Record private notes and status. After agreeing a demo time with them, set **Demo scheduled** and the date, then save. A visitor's proposed time is **not a confirmed booking**. Use **Schedule** for upcoming and overdue actions. The `.ics` export is a 30-minute calendar hold for your own calendar, not an invitation.
- Mark completed demos and outcomes yourself. **Export CSV** includes the filtered enquiries. Protect those files. The delete action removes the enquiry and notes from the active database; maintain an appropriate deletion schedule for backups and exports too.
- **Analytics** uses aggregate server counters, not visitor profiles. UTC daily counts reflect events (not unique people) and can include your own previews. It measures public page views, tour activations, pricing exposure, enquiry popup opens and contact clicks. Customer wins are recorded by owner status, not by a payment provider. This site does not collect payments.

## Run from source

Use Node.js 22 LTS with npm. Native packages `better-sqlite3` and `sharp` need matching platform libraries or a build toolchain if prebuilt binaries are unavailable. Install dependencies on your target platform.

```sh
npm ci
npm run check
npm start
```

`npm start` builds the production client and server and starts the site at port 3000. With a prebuilt application use `npm run serve` instead. Do not open `index.html` directly or upload this project to a static-only host. Express renders the marketing pages on the server, serves only public assets, and provides the owner and enquiry APIs.

### Hosting

Use a **single Node service with a persistent, writable local volume** and an HTTPS reverse proxy. Serve the entire app on the same origin at the domain root. Do not expose a directory listing of the project or serve the database, setup file, backups, or server bundle as assets. Never store live enquiries exclusively on an ephemeral deployment filesystem.

| Environment | Meaning |
| --- | --- |
| `PORT` | Port to bind on `0.0.0.0`, default `3000`. |
| `DATA_DIR` | Path on a private persistent disk. Contains `website.sqlite`, `brand/` and, before activation, `owner-setup.txt`. If unset, data is in `./data`, with the one-time code in the project root. |
| `SITE_URL` | Optional public HTTPS origin used for SEO before you set a domain in the dashboard. |
| `TRUST_PROXY_HOPS` | Number of trusted reverse proxies, default `1`. Set `0` for a direct server. Configure the edge proxy to set the correct client address and HTTPS forwarding headers. |
| `COOKIE_SECURE=1` | Enforce secure owner cookies for HTTPS deployments. Leave unset for local HTTP testing. |
| `SELF_FRAME_ONLY=1` | Restrict embedding to the site itself. Set for your own production domain. Leave unset for the embedded Arena live preview. |

A multi-stage Dockerfile is included. For example, to run behind an HTTPS reverse proxy on the same host:

```sh
docker build -t tutorlane-site .
docker run -d --name tutorlane --restart unless-stopped \
  -p 127.0.0.1:3000:3000 -v tutorlane-data:/var/lib/tutorlane \
  -e COOKIE_SECURE=1 -e TRUST_PROXY_HOPS=1 tutorlane-site
```

Read the activation file on the private volume using your hosting provider’s secure terminal or file manager. Route the domain to the service, enable HTTPS, restrict server access, configure backups and test public requests and sign-in on the deployed origin. Default form controls include server validation, a honeypot, request deduplication, same-origin JSON submissions and rate limits. At higher volumes add appropriate edge protections and move the database and counters to managed infrastructure before scaling horizontally.

### Maintenance

- `npm run backup -- /path/to/private/backups` creates a timestamped, checked SQLite snapshot without active sessions or setup codes, plus uploaded logos. Configure scheduled encrypted off-site backups on your host. Set the same `DATA_DIR` for all administrative commands. To restore, stop the app, back up current files, restore `website.sqlite` and `brand/` together with restricted permissions and restart.
- Lost owner password: stop the web process and use `npm run owner:reset -- --confirm` in a private terminal with the same data directory. Restart to generate a new one-time activation file. This removes the owner and all sessions but keeps the site and enquiries. Anyone with write access to the server can reset the owner; restrict access accordingly.
- The owner console is the source of truth after initialisation. `server/defaults.ts` seeds new installations only. Text is not evaluated as HTML. Public metadata, structured data, social preview, `robots.txt` and `sitemap.xml` use the saved settings. Inter is self-hosted under the SIL Open Font License (see `public/fonts/inter-license.txt`).

## Verification

`npm run check` checks the strict TypeScript types. `npm run build` builds the optimised SSR server and client. The Playwright suite creates an owner and edits content, so **never run it against a live site**. Use a fresh, isolated temporary directory and a free test port, with no customer data. Install Python Playwright and its Chromium browser first. In one terminal:

```sh
npm run build
DATA_DIR=/tmp/tutorlane-qa-check PORT=3901 npm run serve
```

In another terminal on the same development machine:

```sh
QA_DIR=/tmp/tutorlane-qa-check QA_PORT=3901 AXE=1 python checks/website.py
```

Stop the QA server and securely remove its temporary directory afterward. This suite covers page routes, anchors, forms and error states, pricing selection, tour data interactions, keyboard controls, responsive layouts, publishing, login, enquiries, scheduling and exports. The optional axe checks are automated scans, not a certification. Confirm the final site on physical devices and with your actual contact destinations before opening it to customers.
#   T U T O R L A N C E  
 