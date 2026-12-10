# Phase 5 manual QA checklist

Run against a production build: `npm run build && npm run start`.

## Automated
- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build` (no warnings about metadata, images or dynamic APIs)

## Navigation and CTAs
- [ ] Header: every link opens the right page; current page is highlighted
- [ ] Footer: every link works
- [ ] Hero: "Discover Mountainpick" -> /about, "Get in Touch" -> /contact
- [ ] Home: "About Mountainpick Group", "Explore business interests", "Start a Conversation", "Contact Mountainpick Group"
- [ ] /thank-you: "Return to the homepage"

## Contact form (no email credentials)
- [ ] Empty submit: summary lists 6 errors, focus moves to summary, links jump to fields
- [ ] Bad email: field-level error, typed values kept
- [ ] Valid submit: "cannot be delivered... not been sent" message, NOT the thank-you page
- [ ] Submit 6 times quickly: rate-limit message appears
## Contact form (with credentials)
- [ ] Valid submit reaches /thank-you and the email arrives with Reply-To set to the sender

## Keyboard
- [ ] Tab from page top: skip link appears first and works
- [ ] Focus ring visible on every link, button and field (gold on dark, green on light)
- [ ] Mobile menu: opens with Enter/Space, Escape closes it, links close it
- [ ] Form completable with keyboard only

## Responsive (widths 360, 390, 768, 1024, 1440)
- [ ] No horizontal scroll on any page
- [ ] Hero: portrait placeholder stays 4:5, no overlap with text
- [ ] Holding-model diagram stacks cleanly on phones
- [ ] Tap targets at least about 44px

## Other
- [ ] Reduced motion (OS setting): hero does not animate
- [ ] View source: one canonical link, og:image, JSON-LD present
- [ ] /sitemap.xml, /robots.txt, /manifest.webmanifest, /opengraph-image load
- [ ] Lighthouse (production build, mobile): record the four scores
