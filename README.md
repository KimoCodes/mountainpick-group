# Mountainpick Group website (Phase 1)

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

- Listings are created in the admin area only (public seller accounts arrive with role-based auth).
- Inquiries are stored in the database (visible under **Admin → Inquiries**) and, when Resend is
  configured, also emailed as a notification. The database is the delivery channel either way.
- Listing images are stored in `public/uploads/listings/` (gitignored — back it up with the database).

## Admin area

`/admin` — password gate (temporary; full role-based auth arrives in a later phase).
Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in the environment, then sign in at `/admin/login`.

- Dashboard with portfolio stats
- Create / edit / publish / archive / feature / delete projects
- Image and document uploads are stored in `public/uploads/projects/` (gitignored — back it up with the database)

## Contact form (Phase 3)

Copy `.env.example` to `.env.local` and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`
(the from-address must be on a domain verified with Resend). Restart the server after editing.
Without them the form validates but reports honestly that delivery is unavailable.
Rate limiting is in-memory (5 per client per 15 min, 60 overall per hour): fine for one Node process.
Behind Nginx, forward the real client address with `proxy_set_header X-Real-IP $remote_addr;`.

Enquiries opened from a project page (`/contact?project=<slug>`) are tagged with the project
reference in the email.
