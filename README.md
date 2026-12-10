# Mountainpick Group website (Phase 1)

    npm install
    npm run dev        # http://localhost:3000
    npm run typecheck && npm run lint && npm run build

Edit founder name, title and photo in `lib/site-config.ts`. Place the photo in `public/images/` (4:5, at least 1200x1500).

## Contact form (Phase 3)

Copy `.env.example` to `.env.local` and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`
(the from-address must be on a domain verified with Resend). Restart the server after editing.
Without them the form validates but reports honestly that delivery is unavailable.
Rate limiting is in-memory (5 per client per 15 min, 60 overall per hour): fine for one Node process.
Behind Nginx, forward the real client address with `proxy_set_header X-Real-IP $remote_addr;`.
