# Business website

Run `node tools/preview-main.cjs` from the repository root and visit [the local homepage](http://127.0.0.1:8771/). The server maps the two public folders to their existing URLs. Opening a single HTML file directly skips that mapping.

| To change | Edit |
| --- | --- |
| Company information for product pages | [business.json](business.json) |
| Homepage copy, navigation and form fields | [public/index.html](public/index.html) |
| Homepage layout and responsive styles | [public/assets/css/home.css](public/assets/css/home.css) |
| Enquiry draft, mobile menu and touch feedback | [public/assets/js/home.js](public/assets/js/home.js) |
| Category copy | [categories.json](categories.json) |
| Shared category layout and styling | [Category template](tools/category-page.cjs) and [category.css](public/assets/css/category.css) |
| Privacy notice and error page | [privacy.html](public/privacy.html) and [404.html](public/404.html) |
| Tracking and consent | [Analytics integration](../Vayam-Analytics-Dashboard/public/integration/) |

The category generator writes the five product pages and sitemap. It never rewrites the homepage, error page, consent mask or shared stylesheet. After changing category copy or the template, run `node tools/build.cjs` and `node tools/verify.cjs --browser` at the repository root.

The WebP images are already included. The build preserves the public image credits at `/assets/images/SOURCES.json`. [SOURCES.json](SOURCES.json) records the source photos. The optional [image preparation script](tools/prepare-main-images.cjs) uses available original photos and can retrieve missing ones from their recorded source. It is separate from the normal build.

When adding a new public asset, register it in [the release list](../tools/site-files.cjs). Keep the domain, root paths and product slugs stable for existing links.

## Contact information and pictures

Product pages read business.json. The review has a separate snapshot of the same details. Keep the hand-written homepage, structured data and privacy page in sync. The form takes its destinations directly from the visible email and WhatsApp links. After a contact change, update the review contact fields, rebuild the product pages and run `node tools/verify.cjs` from the repository root.

The hero preload and the visible image must have matching responsive sources and sizes. The product page height in `categories.json` describes the source at 640 pixels wide. Existing styles control the displayed crop. [Image checks](../tests/images.cjs) compare dimensions and file sizes with the published assets.
