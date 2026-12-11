# Alison Eyo · Home hub

The page at **https://www.thealisoneyo.com/** (`/index.html`), built from the Claude Design handoff (`design_handoff_alison_eyo_hub`). Plain HTML, CSS and vanilla JS, no build step, like `/job`, `/ai` and `/replay`. The styles and script live in `/home/`; Geist is shared from `/job/fonts/`.

- `/index.html`: markup and meta tags. The content is written into the page, so it works without JavaScript.
- `home/styles.css`: tokens and styles from the handoff (single 680px column, fluid down to phones)
- `home/main.js`: settings (`CONFIG` at the top) and the working parts (clock, workshop states, video, feeds, newsletter, booking)
- `home/motion.js`: visuals and scroll: the swaying window-blind shadows over the hero (from /job), the brown glow canvases on the workshop card and closing panel, the frosted bar, and the scroll-linked effects (hero eases back, video grows into place, the closing name rises). All of it stops with reduced motion or data saver.
- `home/assets/`: avatar and workshop picture (cropped from `/job` and `/ai` images)
- `home/note.js`: the leave-a-note postcard. The footer envelope, the 👋 portrait and "Send an invitation" (Speaking tab) open it.
- `/functions/api/note.js`: sends a postcard to your inbox with Resend. `RESEND_API_KEY` is set in Cloudflare → Workers & Pages → this project → Settings → Variables and Secrets (optional: `NOTE_TO`). `NOTE_FROM` is `Notes <notes@thealisoneyo.com>`, sent from the domain verified in Resend (DNS on Cloudflare). If a send fails, the postcard offers a Copy note backup.
- `/functions/api/feeds.js`: a Cloudflare Pages Function that returns the latest long-form YouTube video (Shorts skipped) and the latest Substack post. The edge caches it for 30 minutes. The page swaps them in on load and keeps its built-in copy if the function fails.

## Settings (`CONFIG` in `home/main.js`)

- **workshop:** start time (UTC), length, the `/ai/` page and the YouTube live link. The card changes on its own: *Upcoming* (photo, cursor spotlight) → *Starting soon* (a countdown in the last 48 hours) → *Live now* (links to YouTube) → *Replay* afterwards.
- **booking:** your Cal.com event (`alison-eyo-qjx7xv/book-a-1-1-call-with-me`, 45 min, £50). Free times come live from Cal.com's public API in the visitor's time zone, and booking and payment open in Cal's pop-up on this page with the chosen time already filled in. Change your hours, price or length in Cal.com; update `minutes` and `price` here to match the card's labels.
- **Resources:** one card per product in `index.html` (search for `class="shop"`). To add a product, copy a card and change its link, image (put it in `home/assets/`), title, line and price. The grid makes room on its own. Prices are written as Serlzo shows them (USD).

## Interactions

- London clock ticks every second. Visitors in another time zone also see "5h ahead of you", and the workshop time in their own time.
- The video plays in place (youtube-nocookie) instead of leaving the page.
- Newsletter: the email is checked, then sent to Substack's free-subscribe endpoint. If Substack can't be reached, a link to subscribe on Substack appears instead.
- Booking: shows a loading shimmer while checking the calendar, then jumps to the first week with free times and selects the first free day. Arrow keys move between days, and on a phone you can swipe the day strip to change weeks. Sat and Sun columns appear only when a week has weekend times in the visitor's zone. After a booking the card confirms it and refreshes the times. If Cal.com can't be reached, it links to your Cal.com page instead.
- Icons are Remix Icon 4.6.0 (Apache-2.0), inlined as a small SVG sprite at the top of `index.html` so they load with the page. To add one, copy its path from remixicon.com into a new `<symbol id="ri-NAME">` and use `<svg class="ri"><use href="#ri-NAME"/></svg>`.
- Footer "email" copies the address; if copying isn't allowed it opens the mail app.
- Sections fade in as they scroll into view (all at once with reduced motion, and everything stays visible without JavaScript).

## Hosting (Cloudflare Pages)
- Static files are served from the repo root. Server code lives in `/functions` (Pages Functions): `api/note`, `api/feeds`, and `xxvi/[[path]]`, which passes `/xxvi` through to its own project.
- `_redirects` and `_headers` replace the old `vercel.json` rules. `_routes.json` makes only `/api/*` and `/xxvi/*` run code; everything else is static.
- `404.html` is the not-found page (without it Pages would serve the home page for every unknown link).
- Analytics: Cloudflare Web Analytics, switched on in the Pages project (no script in the HTML).

