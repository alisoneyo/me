# Alison Eyo · Home hub

The page at **https://www.thealisoneyo.com/** (`/index.html`), built from the Claude Design handoff (`design_handoff_alison_eyo_hub`). Plain HTML, CSS and vanilla JS, no build step, like `/job`, `/ai` and `/replay`. The styles and script live in `/home/`; Geist is shared from `/job/fonts/`.

- `/index.html`: markup and meta tags. The content is written into the page, so it works without JavaScript.
- `home/styles.css`: tokens and styles from the handoff (single 680px column, fluid down to phones)
- `home/main.js`: settings (`CONFIG` at the top) and all the interactions
- `home/assets/`: avatar and workshop picture (cropped from `/job` and `/ai` images)
- `/api/feeds.js`: a Vercel function that returns the latest long-form YouTube video (Shorts skipped) and the latest Substack post. The edge caches it for 30 minutes. The page swaps them in on load and keeps its built-in copy if the function fails.

## Settings (`CONFIG` in `home/main.js`)

- **workshop:** start time (UTC), length, the `/ai/` page and the YouTube live link. The card changes on its own: *Upcoming* (photo, cursor spotlight) → *Starting soon* (a countdown in the last 48 hours) → *Live now* (links to YouTube) → *Replay* afterwards.
- **booking:** `schedulerUrl` is empty, so picking a time opens a pre-filled email asking for that slot. Paste a Cal.com or Calendly link to take real bookings; the chosen date and time are passed along. `hours` are the usual free times in London time; edit them to match your week.
- **prices:** the Career OS full price per currency (the same table as `/replay`).

## Interactions

- London clock ticks every second. Visitors in another time zone also see "5h ahead of you", and the workshop time in their own time.
- The video plays in place (youtube-nocookie) instead of leaving the page.
- Newsletter: the email is checked, then sent to Substack's free-subscribe endpoint. If Substack can't be reached, a link to subscribe on Substack appears instead.
- Booking: the first free day is selected for you. Arrow keys move between days, and on a phone you can swipe the day strip to change weeks. Times show in the visitor's time zone, with the weekday added when it differs from London's.
- Footer "email" copies the address; if copying isn't allowed it opens the mail app.
- Sections fade in as they scroll into view (all at once with reduced motion, and everything stays visible without JavaScript).
