ENIYAN TEX MART — website (static; upload the whole folder to Hostinger public_html)
=================================================================================

>>> AFTER UPLOADING — DO THIS ONCE (makes link previews show on WhatsApp / Facebook):
    Open  https://YOUR-DOMAIN/set-domain.php  in a browser.
    It writes your domain into every share tag, creates sitemap.xml + robots.txt, and deletes itself.
    Then paste your link into https://developers.facebook.com/tools/debug/ and press "Scrape Again"
    (WhatsApp uses the same preview), and submit sitemap.xml in Google Search Console.
    (Alternative: put the domain in _dev/build-pages.js → DOMAIN and run  node _dev/build-pages.js)

SHARE PREVIEW / SEO
  • Logo: assets/brand/ (logo-mark.svg, icon-512/192, apple-touch-icon, favicon-32/16) + favicon.ico
  • Share image: assets/og/default.jpg (1200×630, logo + name + ranges + address + WhatsApp)
  • Every product has its own page (product-et-005.html …) — sharing it shows that saree's photo and name
  • Per-page titles/descriptions, Open Graph + Twitter tags, canonical, ClothingStore + WebSite + Breadcrumb
    + Product schema, site.webmanifest (add-to-home-screen icon), sitemap.xml, robots.txt
  • After adding new products in data.js, run  node _dev/build-pages.js  (then set-domain.php again)
    to create their share pages. Until then they still open via product.html?p=…

CONTACT DETAILS (assets/js/data.js → SETTINGS)
  • WhatsApp orders +91 95970 23901 · eniyantexmart@gmail.com · 48C, TVS Street, Rasipuram
  • Instagram @eniyantexmart · Facebook page link
  • hours — empty = hidden; add when known

REELS / VIDEOS (assets/js/data.js → VIDEOS)
  Paste a reel link into `url` and it plays inside the site (Instagram reel or Facebook video).
  Or upload an MP4 to assets/video/ and use `src`. Cards without a link open the Instagram/Facebook profile.
  • Product names describe the photos ("Maroon Saree with Gold Buttas"); rename to real stock names.
    All prices are "Price on enquiry" (price: null). isNew:true items show in New Arrivals.

EDIT CONTENT        assets/js/data.js  (settings, departments, categories, occasions, products, gallery,
                    hero slides, festival banner + countdown date)
PHOTOS              assets/img/  (storefront.jpg is the showroom image)

FILE STRUCTURE
  assets/css/tokens.css      colours, type, radii, shadows, spacing  (change --brand / --gold to re-colour)
  assets/css/motion.css      CENTRAL ANIMATION SYSTEM — every duration, easing, distance, keyframe,
                             slider interval and the reduced-motion switch
  assets/css/base.css        reset + typography
  assets/css/components.css  all reusable components (numbered 1–29)
  assets/css/pages.css       page layouts + all responsive breakpoints
  assets/css/premium.css     premium LIGHT theme: Cormorant Garamond, ivory/cream/plum/gold, gold-framed hero fan,
                             monogram seal, premium range band, customer card, reels
  assets/css/fonts.css       self-hosted fonts (assets/fonts)
  assets/js/motion.js        Motion controller: scroll reveals + stagger, counters, timed loops,
                             replays — reads its timings from motion.css (no duplicated timing)
  assets/js/components.js    UI library: Header, Navigation (mega menu + mobile drawer), HeroSlider,
                             SectionHead, ProductCard, CategoryTile, DeptTile, Buttons, PromoTile,
                             PromoBanner + Countdown, Drawer, Modal (quick view, lightbox), Toast,
                             Footer, FloatingActions, enquiry bag + wishlist, enquiry forms
  assets/js/pages.js         per-page controllers (they only arrange components)
  _dev/build-pages.js        generates all .html pages from one template:
                               node _dev/build-pages.js
                               SITE_URL=https://yourdomain.in node _dev/build-pages.js  (adds canonical,
                               absolute OG image, sitemap.xml, robots.txt — run once the domain is known)
                             The _dev folder does not need to be uploaded.

PAGES  index · products (shop) · new-arrivals · collections · product · gallery · about ·
       wholesale (bulk & wedding orders) · contact · privacy · 404

ENQUIRIES   Forms, product buttons and the enquiry bag open WhatsApp with details pre-filled.
            Set SETTINGS.enquiryEndpoint to a JSON-POST URL to also save every enquiry.
            Bag and wishlist are kept in the visitor's own browser.

TESTED      All 11 pages at 10 widths (320-1920 px): no JS errors, no horizontal overflow,
            no text overlapping photos or other text, no clipped text.
            69 interaction checks passed (slider autoplay/keys/swipe, mega menu, drawers, bottom-sheet
            filters, quick-view modal focus trap, lightbox, toasts, bag/wishlist, filters, sort,
            pagination, search, form validation, reel player, reduced motion).
