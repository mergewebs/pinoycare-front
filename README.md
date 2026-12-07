# Filipino Care frontend

A dependency-free, static Filipino Care website with four separate pages. Branding follows the supplied logo: orange, gold, and navy.

## Pages

- `index.html`: Home, including the paired-photo carousel, cleaning overview, and full contact section with an enquiry form.
- `services.html`: Our Services, with a photo introduction, six laundry service cards, window cleaning, a three-step enquiry guide, and a quote call to action.
- `jobs.html`: Jobs, with a blog-style work listing, search sidebar, pagination, and an application modal. There is no application form at the bottom of the page.
- `contact.html`: Contact, with a service enquiry form and optional preferred date.

Desktop, mobile, and footer navigation contain Home, Our Services, and Contact. Jobs remains available through the cleaning work links and direct visits. Each page is a complete HTML document and supports direct visits, refreshes, bookmarks, and browser back/forward. No SPA fallback or rewrite rules are needed.

Home service cards link to the Our Services overview. Its six laundry services link to Contact with the service selected. Job cards open the application modal on Jobs with the role selected. Direct visits to `jobs.html#application` also open the modal and honor the `role` query parameter. Forms prepare downloadable text locally; no message or application is sent. No backend, database, or payment integration is included.

The orange homepage banner opens enquiry and application forms in a modal when visitors click Find a Cleaner or Find work. The links still lead to Contact and Jobs when JavaScript is unavailable. Application forms on Home and Jobs share `templates/job-form.html` and require JavaScript. The modal supports Escape, backdrop dismissal, and focus restoration to the selected link.

Home and Contact also share a Find a cleaner / Find work switch in their enquiry cards. Find work shows the application form directly inside the card. Switching preserves details in both forms. The inline and modal applications share `templates/job-form.html`; `templates/enquiry-choice.html` and `enquiry.css` provide the shared choice and refreshed homepage contact styling.

## Run and build

```sh
npm run dev
```

Open http://localhost:5173. No dependency installation is required. The generated HTML also works directly with a static server such as Laravel Herd.

```sh
npm run check
npm run build
```

The production build in `dist/` contains the same four HTML pages and their assets.

Upload only the contents of `dist/` to the production web root after building. Keep the source templates, scripts, development server, tests, Git directory, and local verification artifacts on your development machine. The build excludes reference files, hidden files, logs, and non-public asset formats. Forms still prepare local downloads; connect a backend separately if you need to receive enquiries or applications.

## Shared source

Edit `templates/layout.html` for the shared header, footer, and mobile menu. The remaining `templates/*.html` files contain each page’s layout. `scripts/pages.mjs` generates all four pages using the service data in `site-data.js`. Run `npm run pages` after editing templates when serving directly with Herd; `npm run dev` and `npm run build` regenerate pages automatically.

`navigation.js` handles the mobile menu, enquiry forms, confirmations, downloads, and entrance animations. `app.js` initializes the homepage carousel only. `jobs.js` opens bookmarked applications, filters the three existing work categories, and paginates two cards per page. Searches and pages use URL parameters and support refresh, bookmarks, and browser history. All roles remain visible when JavaScript is disabled. Browser modules use `.js` files for compatibility with Herd’s default MIME types.

`styles.css` provides shared styles, `branding.css` applies the Filipino Care identity, `lady.css` styles the original layout, `experience.css` contains homepage refinements and dialog styles, and `pages.css` styles inner pages. `services.css` is loaded only on Our Services and uses orange and navy accents, responsive service cards, and photo sections. Its photos and icon font are bundled under `assets/services-*`.

The homepage keeps three paired service slides cycling every eight seconds. The left photo reveals from the top and the right from the bottom. Manual selection, keyboard controls, responsive sizing, and reduced-motion behavior remain available.

## Verification

`npm run check` validates JavaScript syntax, generates the pages, confirms that only four root HTML pages exist, and checks navigation, local links, assets, fragments, headings, and the embedded forms.

Start the preview server, then run `npm run verify`. It uses installed Chrome and Node’s built-in WebSocket support to check full page navigation, refreshes, browser history, service and job selections, both enquiry forms, the carousel, images, JavaScript and HTTP errors, removed pages, and all four pages at 320, 390, 768, 1024, and 1440 pixel widths. It also checks service details, visible job listings, and the absence of a bottom application form without JavaScript. Screenshots are saved to `artifacts/`. Missing files return 404 with the included Node server; Herd’s default static fallback serves Home instead.

Set `SITE_URL` to test another server, such as `http://pinoycare-front.test`. Set `STATIC_DIR=dist` when starting `node server.mjs` to preview the production build. `PORT` selects another port; `CHROME_PATH` overrides the default Windows Chrome location.

## Design references

The layout adapts The Qlean’s [Cleaning Lady demo](https://the-qlean.themerex.net/cleaning-lady/), with a paired-photo hero inspired by its [Laundry demo](https://the-qlean.themerex.net/laundry/). The author’s public [Cleaning Lady preview](https://s3.envato.com/files/481047783/qlean/02_the%20Qlean.png) supplied the visual reference and photo crops when direct retrieval was blocked. This is an adaptation, not a verified pixel-exact copy. Reference assets are excluded from the build.

Our Services originally followed the [Our Services reference](https://the-qlean.themerex.net/our-services/). The refreshed page keeps the laundry service categories, icon font, and local photographs while using Filipino Care branding and original service copy. The shared header, footer, and four-page navigation are retained.

Jobs adapts the live [Blog reference](https://the-qlean.themerex.net/blog/), inspected at 1440px and 390px. `jobs.css` supplies its pale blue background, compact introduction with an application link, horizontal image cards, cyan category labels, white search sidebar, and responsive stacked layout. Existing Filipino Care roles, photographs, branding, navigation, and the local application download flow are retained.

Typography uses Stolzl through the existing Adobe Fonts stylesheet with locally bundled DM Sans as a fallback. For production, use your own licensed Adobe Fonts project. Some homepage photo crops contain embedded preview graphics. Original photographs, branding, and theme design belong to their respective owners.
