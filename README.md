# Pinoy Care frontend

A dependency-free, static Pinoy Care website using the layout of The Qlean’s [Cleaning Lady demo](https://the-qlean.themerex.net/cleaning-lady/). Branding follows the supplied Pinoy Care logo: orange, gold, and navy.

## Run and build

```sh
npm run dev
```

Open http://localhost:5173. No dependency installation is required. The files also work with a static web server such as Laravel Herd.

```sh
npm run check
npm run build
```

The deployable static frontend is written to `dist/`.

## Design and behavior

- Split hero with live HTML text, three working service slides, and a large cleaner photograph.
- Spring cleaning, partial cleaning, and window washing summaries with service detail dialogs.
- Portrait and caption, oversized decorative values, quote banner, staggered cleaning photographs, brand statement carousel, and FAQ accordion.
- Full-width photo banner, overlapping inline enquiry form, home journal cards, and Pinoy Care footer.
- Existing navigation, mobile menu, search, booking dialog, illustrative shop, cart, wishlist, and downloadable enquiry flows remain available.
- Responsive layouts, entrance and hover animations, keyboard navigation, and reduced-motion support.

The original CSS provides shared navigation, dialog, and interaction styles. `branding.css` contains Pinoy Care identity styling. `lady.css` implements the current Cleaning Lady page layout.

## Reference and limitations

Cloudflare blocked direct retrieval of the live demo and its original source assets. The author’s public [Cleaning Lady theme preview](https://s3.envato.com/files/481047783/qlean/02_the%20Qlean.png) supplied the visual reference and photo crops. This is an adaptation, not a verified pixel-exact copy. Reference screenshots are retained locally under `assets/reference-*` and excluded from the production build.

The hero has live text and a clean photographic crop. The about portrait and video banner crops contain some embedded preview graphics; live elements cover or align with those. Decorative illustrations and motion timings are approximations. Original licensed Stolzl webfonts were unavailable; headings use locally installed Stolzl when available and otherwise fall back to the bundled DM Sans fonts.

Pinoy Care copy is adapted for the brand. Brand values replace unsupported template customer testimonials and statistics. Product examples are illustrative. Original photographs, branding, and theme design belong to their respective owners.

Forms prepare a text download locally. They do not send messages or process payments. No WordPress, backend, database, analytics, or payment integration is included.

## Browser verification

Start the preview server, then run `node scripts/verify.mjs`. The script uses installed Chrome and Node’s built-in WebSocket support without additional dependencies. It checks desktop and mobile rendering, local assets, hero controls, both enquiry flows, search, cart, brand carousel, FAQ, and mobile menu, plus overflow at 320, 390, 768, 1024, and 1440 pixel widths. Screenshots are saved to `artifacts/desktop.png` and `artifacts/mobile.png`.
