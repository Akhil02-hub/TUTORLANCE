# Tutorlane — Marketing Website & Owner Dashboard

Tutorlane is a marketing website for tutor management software. It includes an owner dashboard for managing website content, pricing, enquiries, and basic analytics.

> **Important:** This is a marketing website, not a production tutor or student application. The custom 3D hero uses SVG and CSS perspective. The interactive product tour uses fictional in-memory records. No tour action processes payments, modifies real student records, or sends reminders.

---

## 1. Open the Website & Sign In

1. Open the running website.
2. Select **Owner sign-in** in the footer, or visit `/admin` on the same domain.
3. For first-time setup, retrieve the one-time activation code from the private `owner-setup.txt` file:
   - By default, it is in the project workspace.
   - When `DATA_DIR` is configured, it is inside that directory.
4. Enter your sign-in email and a password of at least **12 characters**.
5. Save your password in a password manager.

**Security notes:**
- Never publish, share, or commit `owner-setup.txt`.
- The activation file is not accessible through a public web URL.
- The server invalidates the code and removes the file after activation.
- Each installation has one owner account and no default password.
- The login cookie is HTTP-only and expires after 12 hours.
- Use **Account** to change your credentials. Saving account changes signs out other sessions.

**Troubleshooting:** If an embedded preview blocks the sign-in cookie, open the website in its own browser tab and visit `/admin` directly.

---

## 2. Configure the Website Before Launch

Each dashboard edit screen includes a **Save & publish** button. Published changes apply to new page loads without requiring a rebuild.

After publishing, select **View site** to verify the changes.

### 2.1 Brand & Contact

Verify and configure:

- Brand name and legal entity.
- Square brand symbol or logo.
- Official email address.
- International WhatsApp number, including country code.
- Social media URLs.
- HTTPS website domain.
- SEO title and description.

Test the actual WhatsApp link and contact number before launch.

Blank contact channels are hidden automatically. Setting the domain in the dashboard does **not** configure DNS or hosting.

### 2.2 Plans & Pricing

Review the three available plans:

- Basic
- Professional
- Growth

For every published price, provide:

- Currency.
- Billing period.
- Setup charge, or confirmation that there is no setup charge.
- Included features.
- Relevant conditions, such as taxes, usage limits, and renewal terms.

Until these details are supplied, prices remain **on request**.

Also review the introductory quotation note and enable a recommended-plan label only when justified.

### 2.3 Page Content

Review and update:

- Main headline and hero content.
- Product comparisons.
- Six product features.
- Three setup steps.
- Benefits.
- Company story.
- Closing content and calls to action.

The hero illustration and interactive product tour are demonstrations. They are not connected to a live tutor-management application. Ensure all marketing claims match the actual product.

### 2.4 FAQs

Add, edit, reorder, or remove questions.

Provide accurate answers covering:

- Support.
- Plan upgrades.
- Technical requirements.
- Privacy.
- Subscriptions.

### 2.5 Legal Pages

The four policy pages contain draft content and must be reviewed before launch.

Replace drafts with terms appropriate to your business and hosting arrangements. Address:

- Data retention and sharing.
- User rights.
- Customer support.
- Payments and refunds.
- Cancellation rules.

For each legal page:

1. Edit the content.
2. Preview the page.
3. Confirm that it has been reviewed.
4. Publish it.

Draft pages remain visible and clearly labelled, but they are excluded from indexing and the sitemap. Editing a legal page resets its review checkbox.

> The policy drafts are starting points, not legal advice. Obtain appropriate business and legal review before publishing them.

### 2.6 Brand & Image Rights

Review the brand name, imagery, and usage rights before launch.

The editorial classroom image and sample portraits are AI-generated illustrations. They are not customer endorsements or staff profiles.

---

## 3. Manage Website Enquiries

The **Enquiries** section receives submissions from:

- Demo request forms.
- Pricing forms.
- Contact forms.
- Support forms.

A successful submission means the server saved the enquiry to SQLite.

### 3.1 How the Enquiry Inbox Works

The website inbox is the backend. It does not require a separate CRM or SMTP account.

- No email is sent automatically.
- Refresh the inbox to retrieve new records.
- The inbox also supports periodic refreshes while open.
- Search, filter, and open enquiry records.
- Contact people using their email or phone links.
- Add private notes and update enquiry status.

### 3.2 Schedule a Demo

After agreeing on a demo time with the person:

1. Open the enquiry.
2. Set its status to **Demo scheduled**.
3. Enter the agreed date.
4. Save the record.

**Important:** A time proposed by a visitor is not a confirmed booking. Confirm the time with the person before scheduling it.

Use the **Schedule** section to review upcoming and overdue actions.

The `.ics` export creates a 30-minute calendar hold for your own calendar. It does not send an invitation to the visitor.

### 3.3 Track Outcomes & Export Data

- Mark completed demos and their outcomes manually.
- Use **Export CSV** to export the currently filtered enquiries.
- Protect exported files because they may contain personal information.
- The delete action removes an enquiry and its notes from the active database.

Maintain an appropriate deletion schedule for backups and exported files as well.

---

## 4. Analytics

The **Analytics** dashboard uses aggregate server counters, not individual visitor profiles.

It tracks:

| Metric | What It Measures |
|---|---|
| Page views | Public website page views |
| Tour activations | Product tour activations |
| Pricing exposure | Pricing section exposure |
| Enquiry popup opens | Enquiry popup interactions |
| Contact clicks | Contact link interactions |

Additional notes:

- Daily counts use UTC.
- Counts represent events, not unique visitors.
- Your own previews may be included.
- Customer wins are recorded through owner-updated enquiry status.
- No payment provider is connected.
- The website does not collect payments.

---

## 5. Run the Project from Source

### Requirements

- Node.js 22 LTS.
- npm.
- A compatible platform environment for native dependencies.

The native packages `better-sqlite3` and `sharp` require matching platform libraries. If prebuilt binaries are unavailable, a build toolchain may be required.

### Installation

```bash
npm ci
```

### Type Checking

```bash
npm run check
```

### Start the Application

```bash
npm start
```

The `npm start` command builds the production client and server, then starts the application on port `3000`.

To run an already-built application:

```bash
npm run serve
```

**Important:**
- Do not open `index.html` directly in a browser.
- Do not upload the project to a static-only hosting provider.
- Express renders the marketing pages on the server, serves public assets, and provides the owner and enquiry APIs.

---

## 6. Production Hosting

### Recommended Architecture

Use:

- A single Node.js service.
- A persistent, writable local volume.
- An HTTPS reverse proxy.
- The entire application on the same origin at the domain root.

Do not expose the project directory, database, setup file, backups, or server bundle as public assets.

Never store live enquiries exclusively on an ephemeral deployment filesystem.

### Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Port to bind on `0.0.0.0`. Default: `3000`. |
| `DATA_DIR` | Private persistent directory containing `website.sqlite`, `brand/`, and the initial `owner-setup.txt`. |
| `SITE_URL` | Optional public HTTPS origin used for SEO before a domain is configured in the dashboard. |
| `TRUST_PROXY_HOPS` | Number of trusted reverse proxies. Default: `1`. Set to `0` for a direct server. |
| `COOKIE_SECURE=1` | Enforces secure owner cookies for HTTPS deployments. Leave unset for local HTTP testing. |
| `SELF_FRAME_ONLY=1` | Restricts embedding to the website itself. Enable on your production domain; leave unset for the embedded Arena live preview. |

When `DATA_DIR` is unset, application data is stored in `./data`, and the one-time setup code is generated in the project root.

### Docker Deployment

A multi-stage Dockerfile is included.

Example deployment behind an HTTPS reverse proxy on the same host:

```bash
docker build -t tutorlane-site .

docker run -d \
  --name tutorlane \
  --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  -v tutorlane-data:/var/lib/tutorlane \
  -e COOKIE_SECURE=1 \
  -e TRUST_PROXY_HOPS=1 \
  tutorlane-site
```

### Production Launch Steps

1. Deploy the Node.js service.
2. Configure a private persistent data volume.
3. Read the activation file through your hosting provider's secure terminal or file manager.
4. Point your domain to the service.
5. Enable HTTPS.
6. Restrict server and filesystem access.
7. Configure backups.
8. Test public website requests and owner sign-in on the deployed domain.
9. Test actual contact destinations and forms.

### Built-in Request Protections

Default form controls include:

- Server-side validation.
- Honeypot protection.
- Request deduplication.
- Same-origin JSON submissions.
- Rate limits.

At higher volumes, add appropriate edge protections and move the database and counters to managed infrastructure before scaling horizontally.

---

## 7. Backups & Maintenance

### 7.1 Create a Backup

Run:

```bash
npm run backup -- /path/to/private/backups
```

The command creates a timestamped, checked SQLite snapshot. It excludes active sessions and setup codes and includes uploaded logos.

Configure scheduled, encrypted, off-site backups on your hosting provider.

Always use the same `DATA_DIR` for all administrative commands.

### 7.2 Restore a Backup

1. Stop the application.
2. Back up the current files.
3. Restore `website.sqlite` and `brand/` together.
4. Apply restricted file permissions.
5. Restart the application.

### 7.3 Reset a Lost Owner Password

If the owner password is lost:

```bash
npm run owner:reset -- --confirm
```

Run this from a private terminal using the same data directory.

The reset process:

- Removes the owner account.
- Invalidates all existing sessions.
- Keeps the website and enquiry records.
- Generates a new one-time activation file after restart.

Anyone with write access to the server can reset the owner account. Restrict server access accordingly.

### 7.4 Source of Truth

After initialisation, the owner dashboard is the source of truth for website content.

`server/defaults.ts` provides seed values only for new installations.

Additional implementation details:

- Text content is not evaluated as HTML.
- Public metadata and structured data use saved settings.
- Social previews use saved settings.
- `robots.txt` and `sitemap.xml` use saved settings.
- Inter is self-hosted under the SIL Open Font License.

Font license:

```text
public/fonts/inter-license.txt
```

---

## 8. Verification & Testing

### 8.1 Automated Checks

Run strict TypeScript checks:

```bash
npm run check
```

Build the application:

```bash
npm run build
```

### 8.2 Playwright Test Suite

The Playwright suite creates an owner account and edits website content.

> **Never run this suite against a live website.** Use a fresh, isolated temporary directory and an unused test port with no customer data.

Install Python Playwright and its Chromium browser before running the tests.

**Terminal 1 — Build and start the isolated QA server:**

```bash
npm run build

DATA_DIR=/tmp/tutorlane-qa-check \
PORT=3901 \
npm run serve
```

**Terminal 2 — Run the tests on the same development machine:**

```bash
QA_DIR=/tmp/tutorlane-qa-check \
QA_PORT=3901 \
AXE=1 \
python checks/website.py
```

After testing:

1. Stop the QA server.
2. Securely remove the temporary QA directory.

### 8.3 Test Coverage

The suite covers:

- Page routes and anchors.
- Forms and error states.
- Pricing selection.
- Product tour interactions.
- Keyboard controls.
- Responsive layouts.
- Content publishing.
- Owner login.
- Enquiry management.
- Scheduling.
- Data exports.

Optional axe checks are automated accessibility scans, not an accessibility certification.

Finally, test the deployed website on physical devices and verify all contact destinations before opening it to customers.

---

## 9. Final Launch Checklist

Use this checklist before making Tutorlane publicly available.

- [ ] Verify the brand name and legal entity.
- [ ] Upload the official brand symbol.
- [ ] Configure and test email and WhatsApp links.
- [ ] Configure the production domain and HTTPS.
- [ ] Review all three plans and their pricing details.
- [ ] Verify all product claims and features.
- [ ] Review page content, comparisons, and FAQs.
- [ ] Replace and review all legal policy drafts.
- [ ] Confirm the legal-page review status.
- [ ] Test demo, pricing, contact, and support forms.
- [ ] Test owner login on the production domain.
- [ ] Configure persistent storage and backups.
- [ ] Verify enquiry management and CSV exports.
- [ ] Test responsive layouts on physical devices.
- [ ] Confirm that no private files or directories are publicly accessible.

**Tutorlane is ready for launch only after the actual product, business details, legal content, contact channels, and production environment have been verified.**
