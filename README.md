# Granada Labs — multi-page diagnostic healthcare concept

## Run locally
Open `index.html` or run `python -m http.server 8000` from this folder.

## Pages added
Home, Lab Tests, Health Packages, Health Categories, Centres, About, For Doctors, Corporate Healthcare, Careers, Health Insights, FAQs, My Account, Cart, reusable Test Detail, reusable Package Detail, and Admin Demo.

## Important production limitations
This is a front-end concept only. Catalogue details, prices, parameter counts, timings, centre records and trust claims are sample placeholders. The demo currently uses each catalogue MRP as its displayed payable price; no additional reference-price discount is fabricated. Verify all amounts with the laboratory before launch. Authentication, booking, checkout, payments, reports, admin persistence, doctor/corporate portals and secure patient records are not connected to a backend. Do not enter real patient data or use this for clinical decisions. Before launch, integrate a secure backend, payment provider, verified laboratory data, medical review, privacy/security controls, audit logs and applicable Indian compliance requirements.

The fictional Granada Labs name must be checked for trademark/domain availability. Original SVG illustrations and bundled GSAP, ScrollTrigger, Lenis, GSAP Flip and Lucide assets are retained.


## Premium interaction layer (added)
- `css/premium.css`, `js/premium.js` load on every page and use the bundled GSAP (3.12.5) + ScrollTrigger.
  1. **Hide-on-scroll header** – header slides away scrolling down, returns scrolling up (always visible near the top, while typing, or with the menu open).
  2. **SVG morph page transition** – every internal link covers the screen with a curved gradient wave, then reveals the next page. (GSAP tweens the path's `d` attribute – no Club plugin needed.) Add `data-no-pt` to a link to skip it.
  3. **Falling-panel menu** – burger on every page. Panels slide in, then drop away with a random tilt (single timeline, `.clear()` and rebuild).
- Lenis smooth scrolling now also runs on inner pages.

## WhatsApp lead conversion (added)
- `js/wa.js` – builds the message, opens `https://wa.me/<CONTACT.tel>?text=…`, keeps a local lead log. The number comes from `CONTACT.tel` in `js/data.js`.
- **Cart page** (`cart.html`, `js/checkout.js`) – quantity edit, details form (name, Indian mobile validation, city, date, slot, home/centre, address, consent) → "Book on WhatsApp" with an itemised message and a reference ID like `GL-4F2A9K`.
- One-tap entry points: floating WhatsApp button (sends the cart if it has items), cart drawer on the home page, product cards, detail pages, the home-page band, the menu.
- Doctor / Corporate / Careers forms also send via WhatsApp.
- `admin.html` shows every lead captured **in this browser only** (localStorage). UTM source (`?utm_source=instagram`) is added to the message and the log.

### Before going live
WhatsApp only delivers the lead when the visitor taps *Send*. For reliable capture, post each lead to your own backend / CRM (or use the WhatsApp Business Cloud API) in `GL.saveLead` in `js/wa.js`. Prices remain sample data until verified.

## System-by-System card loop (added)
- `js/sysloop.js`, `css/sysloop.css` (+ `js/vendor/Draggable.min.js`, GSAP 3.12.5) load on `index.html` only.
- The "Explore Your Health, System by System" section pins while you scroll; the 10 system cards run on GSAP's seamless-loop technique. The centred card drives the existing `showSystem()` panel (tests, prices, Add to Cart).
- Also works with drag/swipe, Prev/Next, ←/→ keys and tapping a side card. Scrolling stops on the nearest card.
- Falls back to the original tab row when `prefers-reduced-motion` is set, the viewport is under 620px tall, or a library fails to load.
- Tune in `sysloop.js`: `spacing` (card density) and `perCard()` (scroll distance per card).

## Logo theme + GSAP loop update
- **Palette** (from the logo): crimson `#B40023`, cream `#FCF0D6`, with white and pale rose surfaces. Tokens live at the top of `css/style.css` (`--deep`, `--peach`, `--cream`, `--ivory`). No maroon / dark surfaces and no green anywhere; illustrations in `assets/images` were re-tinted to match.
- **Page transition** wave and the **falling-panel menu** use the same crimson → rose → cream gradient (`js/premium.js`, `css/premium.css`).
- **Carousels** (`js/carousel.js` → `gsapLoop`): replaced the Flip "caterpillar" (cards got stuck at scale 0) with a GSAP infinite ring. Cards arrive one after another and loop forever; pauses on hover/focus/off-screen; arrows, drag/swipe and ←/→ keys work. Tune speed per rail in `initCarousels()` (`every:` seconds per card).
- Promo carousel height fixed (it was collapsing to 0 height). The green WhatsApp band was removed from the home page; the floating WhatsApp button and menu entry remain, in crimson.


## Genetic testing reference page
Added `genetic-testing.html`, an educational guide covering genetic blood test technologies, clinical purposes, age-specific considerations, counseling and sample preparation. The page is included in the sitemap and site navigation. Its content is informational and does not confirm test availability or constitute medical advice.

## Photography
Run `python tools/build_photos.py` from this folder to build the locally hosted photo map. The script uses a visually curated pool of Pexels and permissively licensed Openverse/Wikimedia Commons images, normalizes them to a consistent 1280×800 card ratio, and chooses images by health-area tags. Catalogue cards are paginated in batches of 24, with no repeated photo within a page; images may be reused on other pages. Photo assignments are also unique within each visible section group. The build stops if a source image, attribution record, or required image is missing.

The generated runtime map is `js/photos.js`. Image titles, creators, source links, license details, selected health-area tags and SHA-256 digests are recorded in `assets/images/photos/photo-attribution.json`. The builder needs Python 3.10+ and Pillow (`python -m pip install Pillow`). It uses no API key and does not hotlink images at runtime.
