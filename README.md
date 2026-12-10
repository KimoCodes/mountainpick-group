# Mountainpick Group website

    npm install
    npm run dev        # http://localhost:3000
    npm run typecheck && npm run lint && npm run build

Edit founder name, title and photo in `lib/site-config.ts`. Place the photo in `public/images/` (4:5, at least 1200x1500).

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
form works without any email configuration. When `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and
`CONTACT_FROM_EMAIL` are set (from-address on a Resend-verified domain), a notification email is
also sent best-effort; failures are logged and never block the submission.

Rate limiting is in-memory (5 per client per 15 min, 60 overall per hour): fine for one Node process.
Behind Nginx, forward the real client address with `proxy_set_header X-Real-IP $remote_addr;`.

Enquiries opened from a project page (`/contact?project=<slug>`) are tagged with the project
reference in the stored record and the email.
