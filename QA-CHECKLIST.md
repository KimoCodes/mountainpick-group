# Phase 5 manual QA checklist

Run against a production build: `npm run build && npm run start`.

**Status: PASSED** (2026-10-10, production build on localhost:3000)

## Automated
- [x] `npm run typecheck`
- [x] `npm run lint` (1 pre-existing warning: anonymous default export in postcss.config.mjs)
- [x] `npm test` (43/43)
- [x] `npm run build` (no warnings about metadata, images or dynamic APIs)

## Navigation and CTAs
- [x] Header: every link opens the right page; current page is highlighted (`aria-current`)
- [x] Footer: every link works (crawl: 41 unique internal URLs, all 200)
- [x] Hero: "Discover Mountainpick Africa" -> /about, "Get in Touch" -> /contact
- [x] Home: "About Mountainpick Africa", "Explore business interests", "Start a Conversation", "Contact Mountainpick Africa"
- [x] /thank-you: "Return to the homepage"

## Contact form (no email credentials)
- [x] Empty submit: summary lists 6 errors, focus moves to summary, links jump to fields
- [x] Bad email: field-level error, typed values kept
- [x] Valid submit: "cannot be delivered... not been sent" message, NOT the thank-you page
- [x] Submit 6 times quickly: rate-limit message appears (kicked in after quota)
- [x] Keyboard-only completion end-to-end (Playwright)

## Contact form (with credentials)
- [ ] Valid submit reaches /thank-you and the email arrives with Reply-To set to the sender
  - N/A for now: Resend is not configured (`.env` has empty keys). Re-test when credentials are added.

## Keyboard
- [x] Tab from page top: skip link appears first and works (focus lands on #main)
- [x] Focus ring visible on every link, button and field (gold on dark, green on light)
- [x] Mobile menu: opens with Enter/Space, Escape closes it, links close it
- [x] Form completable with keyboard only

## Responsive (widths 360, 390, 768, 1024, 1440)
- [x] No horizontal scroll on any page
- [x] Hero: portrait placeholder stays 4:5, no overlap with text
- [x] Holding-model diagram stacks cleanly on phones
- [x] Tap targets at least about 44px (footer links given min-h/min-w-11)

## Other
- [x] Reduced motion (OS setting): hero does not animate (global transition-duration override + hero-in: none)
- [x] View source: one canonical link, og:image, JSON-LD present (all checked pages)
- [x] /sitemap.xml, /robots.txt, /manifest.webmanifest, /opengraph-image load (+ /twitter-image, /icon.svg; /favicon.ico rewritten to icon.svg)
- [x] Lighthouse (production build, mobile): **100 / 100 / 100 / 100** (performance / accessibility / best-practices / seo) on /; /projects, /buy-sell and listing detail also 100 after contrast fixes

## Issues found and fixed during this QA pass
1. **og:image + twitter:image missing on all subpages** — `pageMetadata()` set `openGraph` without `images`, replacing the file-convention image. Fixed in `lib/seo.ts` (explicit images on every page).
2. **/favicon.ico 404** — added rewrite to `/icon.svg` in `next.config.mjs`.
3. **Skip link did not move focus** — `<main id="main">` had no `tabIndex={-1}`; added (plus outline suppression on the skip target).
4. **Color-contrast failures (Lighthouse a11y 96–97)** — `text-navy/55|60|65` (3.3–4.4:1) bumped to `text-navy/70` (5.1:1) across the site; `ConditionBadge` gained an `onDark` variant for the navy listing hero (forest-on-navy was 1.7:1).
5. **Footer tap targets 17px tall** — footer links now `inline-flex min-h-11 min-w-11`.
6. **Second form submit failed the timing check** — React resets uncontrolled forms after each server action, wiping the hidden `startedAt` field. Both `ContactForm` and `ListingInquiryForm` now stamp page-load time and re-assert it after every render.
