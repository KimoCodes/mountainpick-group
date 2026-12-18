# Tensorafrica website

    npm install
    npm run dev        # http://localhost:3000
    npm run typecheck && npm run lint && npm run build

Edit co-founder names, titles and photos in `lib/site-config.ts`. Place photos in `public/images/` (4:5, at least 1200x1500).

## Database & project portfolio

PostgreSQL + Prisma. Copy `.env.example` to `.env` and set `DATABASE_URL`, then:

    npm run db:migrate   # create/apply migrations
    npm run db:seed      # optional sample projects and listings
    npm run db:studio    # browse tables

Public portfolio: `/projects` (search, status/category/featured filters) and `/projects/[slug]`
(detail page with opportunities, documents and an enquiry CTA). Published projects also appear
in `sitemap.xml`.

## Buy & sell marketplace (Phase 2)

Public marketplace at `/buy-sell` (search, category/condition/featured filters) and
`/buy-sell/[slug]` (detail page with price, condition, quantity and a per-listing inquiry form).

- Listings are created in the admin area only (there are no public seller accounts).
- Inquiries are stored in the database (visible under **Admin → Inquiries**) and, when Resend is
  configured, also emailed as a notification. The database is the delivery channel either way.
- Listing images are stored in `public/uploads/listings/` (gitignored — back it up with the database).

## Admin area (Better Auth)

`/admin` requires a session. Sign in at `/admin/login` with email + password (credentials come from
`ADMIN_EMAIL` / `ADMIN_PASSWORD`, provisioned by `npm run db:seed`). Authentication is handled by
Better Auth (`lib/auth.ts`, adapter on Prisma, cookie `better-auth.session_token`).

Environment (`.env`):

    ADMIN_EMAIL=...              # admin login email (seed creates this user)
    ADMIN_PASSWORD=...           # admin login password (seed hashes it)
    BETTER_AUTH_SECRET=...       # required in production; generate with: openssl rand -base64 32
    BETTER_AUTH_URL=http://localhost:3000   # set to the public https origin in production

Roles: `admin` and `editor` (both may manage content; `admin` is reserved for admin-only areas).
Public self-sign-up is disabled — the `/api/auth/sign-up/email` endpoint returns 403 and the seed
is the only user source. Sign-in is rate-limited (10 per 15 min per email).

- Dashboard with portfolio stats
- Create / edit / publish / archive / feature / delete projects, listings; reply to inquiries
- Image and document uploads are stored in `public/uploads/projects/` and `public/uploads/listings/`
  (gitignored — back them up with the database)

## Inquiry inbox

**Admin → Inquiries** merges listing-page and contact-page inquiries in one inbox:

- Pipeline status per inquiry (`New → Open → Follow-up → Closed`), assignee (staff users),
  follow-up date with overdue/due-today markers, and internal notes on the detail page
  (`/admin/inquiries/<type>/<id>`).
- Filters by type, status, assignee and follow-up window; the nav badge counts `New` inquiries.
- Reading an inquiry (`read`) is separate from its pipeline status — the badge follows status.

## Contact form

Contact submissions are stored in the database first (visible under **Admin → Inquiries**), so the
form works without any email configuration. Notification emails (contact + listing inquiries) go
to `CONTACT_TO_EMAIL` through the configured provider:

1. **Brevo SMTP (current production setup)** — set `EMAIL_PROVIDER=smtp`, `SMTP_HOST`,
   `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `EMAIL_FROM`.
   Verify the sender/domain in Brevo and add the Brevo SPF/DKIM DNS records.
2. **Resend** — set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` and
   `CONTACT_FROM_EMAIL` (from-address on a Resend-verified domain).

Failures are logged and never block the submission.

Every stored enquiry also gets a confirmation email to the sender with their tracking code
(`MP-XXXXXXXX`) and a link to `/track` (best-effort — same provider path, never blocks the form).

Rate limiting is in-memory (5 per client per 15 min, 60 overall per hour): fine for one Node process.
Behind Nginx, forward the real client address with `proxy_set_header X-Real-IP $remote_addr;`.

Enquiries opened from a project page (`/contact?project=<slug>`) are tagged with the project
reference in the stored record and the email.

## Admin notifications, email queue and messaging

- `ADMIN_NOTIFICATION_EMAIL` receives durable notifications for registrations, account deletion,
  inquiries, project requests, seller submissions, listing creation/publication, orders,
  support tickets/replies, proposal decisions, client request replies, order cancellations and
  moderation reports. Each email includes the event, actor, key details, an
  `Africa/Kigali` timestamp and an admin dashboard link.
- Email delivery is stored in a database outbox (`EmailDelivery`) and retried with bounded
  exponential backoff. The action that created the email never waits for provider delivery.
- **Admin → Messages** is admin-only. It can send in-app, email or both to one user, selected
  users or all users. Large sends require a preview and exact-count confirmation. Sent history
  records per-recipient delivery status.
- Inquiry detail pages let an admin reply by email to contact/listing inquiries without requiring
  the sender to have an account.
- Admin replies to inquiries and support tickets can choose email, in-app, or both.
- The admin Email History page shows provider acceptance, failures, bounces and supports resend.
- Registered users can opt out of general updates and newsletters while essential emails remain enabled.
- Marketing messages include an unsubscribe link; opted-out users are skipped.

### Email deployment checklist

1. Verify the sender/domain in Brevo. Set `EMAIL_PROVIDER=smtp`, `SMTP_HOST`,
   `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `EMAIL_FROM`.
2. Add the exact DNS records shown by Brevo:
   - **SPF**: a single TXT record at the domain/root that authorises Resend's sending service.
     Merge it with existing SPF records; do not create two SPF TXT records.
   - **DKIM**: add the selector/CNAME or TXT records shown by Resend for the verified domain.
   - **DMARC**: add a `_dmarc` TXT record (start with `v=DMARC1; p=none; rua=mailto:...`,
     then move to `quarantine`/`reject` after monitoring).
3. Set `ADMIN_NOTIFICATION_EMAIL`, `BETTER_AUTH_URL`, `CONTACT_TO_EMAIL`,
   `EMAIL_QUEUE_SECRET`, `CRON_SECRET`, `EMAIL_BOUNCE_SECRET` and
   `EMAIL_INBOUND_SECRET` in the production environment.
4. Apply migrations (`npm run db:deploy`) and schedule `GET /api/email/process` with the
   `Authorization: Bearer <EMAIL_QUEUE_SECRET>` header (or configure `CRON_SECRET` in your
   scheduler). Run it at least every minute; retries continue automatically.
5. Configure Brevo bounce webhook delivery to `POST /api/email/bounce` with
   `x-email-bounce-secret`. The webhook marks provider-reported bounces.
6. For automatic incoming reply linking, use Gmail API OAuth2 credentials and a worker that
   polls or watches `tensorafrica@gmail.com`, extracts the `MP-XXXXXXXX` reference, and sends
   the message to `POST /api/email/inbound` with `x-email-inbound-secret`.
7. Test with `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Tests mock the
   email provider and never send real email.

## Buyer-side inquiry tracking

Both inquiry types get a tracking code (`MP-XXXXXXXX`, unique index on `ListingInquiry.reference`
and `ContactInquiry.reference`) when they are stored:

- **Listing inquiries** show the code on the success panel with a “Check inquiry status” link;
  **contact enquiries** redirect to `/thank-you?ref=MP-XXXXXXXX`, which displays the code.
- **`/track`** looks an inquiry up by tracking code + email address (the email acts as the lookup
  secret, case-insensitive) and shows the pipeline status (`New → Open → Follow-up → Closed`),
  submitted/updated dates and a link back to the listing for listing inquiries. Wrong email →
  generic “no match” message; rate-limited (`track-inquiry-ip`, 10 per 15 min per client).
- The footer links to `/track`; lost codes fall back to `/contact`.
- Confirmation emails with the code are best-effort: SMTP/Resend failures are logged and never
  affect the stored inquiry or the success panel.
- Codes for pre-existing dev rows were backfilled by migration
  `20261212203000_add_inquiry_references`; the seed uses `MP-SEEDL001/002` and `MP-SEEDC001/002`.

## Seller submissions

**Public → `/sell`**: sellers submit a project or item (description, category, condition, optional
price and up to 5 documents). Each submission gets a tracking code (`MP-XXXXXXXX`, unique index,
shown on the success panel) and is stored as `SellerSubmission` + `SellerDocument`. Documents are
saved to `public/uploads/submissions/` (gitignored, served under the same origin).

- **`/sell/status`** looks a submission up by tracking code + email address (the email acts as the
  lookup secret) and shows the status, dates and a link to the listing once it is live.
- A confirmation email with the tracking code and the `/sell/status` link is sent to the seller on
  submit (best-effort — the success panel remains the primary channel).
- **Admin → Submissions** (`/admin/submissions`): review queue with a status filter; the nav badge
  counts `RECEIVED`. The detail page sets status, holds an internal note and shows the documents.
- **`Approved` is only reachable through “Approve & create draft listing”**, which creates a
  `draft` listing (slugified from the title, `published: false`) and links it back to the submission.
  Publish it from **Admin → Listings** after review.
- Anti-spam on the public form: honeypot field (silent success, no code issued), minimum fill time
  (`MIN_FILL_MS`, stamped at page load) and rate limits (`sell-ip` 5 / 15 min, `sell-global` 60 / h).
- Seed: `npm run db:seed` adds three sample submissions (Received, Under review, Rejected) when the
  table is empty.

Validation lives in `lib/seller-validation.ts` (pure, unit-tested in `tests/seller-validation.test.ts`);
queries in `lib/submissions.ts`; the submit/track actions in `app/sell/actions.ts`; admin actions in
`app/admin/(panel)/submissions/actions.ts`.

## Partners

**Public → `/partners`**: showcase of partner companies, organisations and institutions — logo,
partnership category, collaboration type, profile description and optional website. Cards link to
`/partners/<slug>` with the full profile and a **Joint projects** section (implicit many-to-many
with `Project`; only published, non-archived projects are shown). Filters: search, category and
featured-only, as a plain GET form.

- **Admin → Partners** (`/admin/partners`): table with Live/Featured flag toggles, joint-project
  count and edit links. The form (`components/admin/PartnerForm.tsx`) covers name, auto-generated
  slug, website, category (with suggestions), collaboration type, description, logo upload
  (`public/uploads/partners/`), a multi-select of joint projects and visibility flags.
- Logos are optional — cards and profiles fall back to the partner's initial.
- Seed: `npm run db:seed` adds three sample partners (featured, plain, draft) when the table is
  empty; the first is linked to an existing project as a joint project.

Validation lives in `lib/partner-validation.ts` (pure, unit-tested in `tests/partner-validation.test.ts`);
queries in `lib/partners.ts`; admin actions in `app/admin/(panel)/partners/actions.ts`.

## Homepage intro animation

First visit per browser session (tab) plays a one-shot intro over the home page; afterwards the
hero is static. Skipped entirely for `prefers-reduced-motion` and for repeat visits.

- **Pre-paint gate** — an inline script in `app/page.tsx` sets `html[data-intro="play"]` before the
  first frame only when the session flag (`ta-intro-v1` in `sessionStorage`) is absent and motion is
  allowed; `<html>` carries `suppressHydrationWarning` for it. Without JS the overlay never shows.
- **Timeline** (`components/intro/IntroOverlay.tsx` + keyframes in `styles/globals.css`): near-black
  panel with a 000→100 counter (bottom left), brand label (bottom right) and a gold progress line;
  `TENSORAFRICA` rises letter by letter from masks (40 ms stagger), holds ~1 s, slides out, then the
  panel lifts (400 ms ease-in-out) — ~3.5 s total, anchored to page load so late hydration stays in
  sync.
- **Hero entrance** (`components/sections/Hero.tsx`): once the panel lifts, the full-width wordmark
  raises letter by letter, then the headline, then the gold CTA, while the background photo sharpens
  from `blur(24px)` over 1.5 s. Base state is fully visible, so no-JS / reduced-motion users never
  see hidden content.
- **Photo** — `public/images/hero-founder.jpg` (object-position `center 35%`); replace the file to
  swap the hero image.
- E2E: `node .qa-intro.smoke.mjs` (first visit, reload, reduced motion, mobile, client-side nav).
