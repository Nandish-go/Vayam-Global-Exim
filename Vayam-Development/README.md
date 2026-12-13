# Vayam development — four active designs

Only **Classic**, **Refined**, **Signature** and **Trade** are active in this review collection. The preserved baseline is unchanged; the deployed business site received analytics and search improvements on 24 October 2026 while retaining its established homepage design. Earlier Origin, Atlas, Pulse, Astra and Edition work remains recoverable from local Git history, the named pre-consolidation stash and the archive tags described in the repository README.

| Candidate | Direction |
|---|---|
| Classic | Evolution of the live forest-green split hero and familiar business story |
| Refined | Lighter ivory composition, photographic category navigation and a clearer route to an enquiry |
| Signature | Editorial typography, large spice photography and a category gallery |
| Trade | Rich forest-green editorial opening, four photographic category tiles and product comparison |

Run `node preview.cjs` in this folder, then open http://127.0.0.1:8770/. The review studio links all four designs, the preserved live baseline, a two-up comparison with selectable widths and locally saved notes, and the separate Analytics Studio preview. Stop the server with Ctrl+C. VS Code Live Server can also open this folder's index.html; use the custom preview server for the dashboard link.

The separate [analytics dashboard](../Vayam-Analytics-Dashboard/README.md) is available at http://127.0.0.1:8770/dashboard/ while this preview server runs. It starts empty; sample figures require an explicit click. Imported reports remain in the current browser tab and must have their source checked.

For friends, use the public [review gallery](https://vayam-four-design-review.nandish072.chatgpt.site) or [comparison page](https://vayam-four-design-review.nandish072.chatgpt.site/responsive.html). This is a hosted snapshot of these same four designs; local changes require republishing. [SHARING.md](SHARING.md) records the links, feedback controls and publishing source.

All four share the complete 32-entry catalogue, business information, product search, comparison, shortlist, quantity/sample/destination fields, reviewed email/WhatsApp handoffs and consent-aware analytics. Phone and WhatsApp have separate labelled contact links. The Google map displays the registered office complex, with a separate directions link to the existing business listing. Messages are only prepared; visitors send them from their chosen app.

Edit the sources listed in SOURCE-MAP.md. Run `node tools/build.cjs` and `node tests/verify.cjs` afterwards. No package installation or framework service is required. The builder is self-contained within this folder and does not rebuild the live baseline or historical designs.

The live business-site integration is in `../Vayam-Analytics-Dashboard/public/integration/`. Production GA4 is configured and verified; the four designs and local previews remain excluded. Clarity project `z2xvqfy55k` is configured for the live business site through the same consent choice, with form masking. Read the [analytics setup](../Vayam-Analytics-Dashboard/docs/SETUP.md) and [verification history](../Vayam-Analytics-Dashboard/docs/checkpoints/) for background; older development measurement notes describe the earlier preparation stage. The local inspector is for verification, not a visitor dashboard. Development pages intentionally use noindex; the local server binds only to 127.0.0.1.

See QA-RESULTS.md for verified behaviour and limitations. Image credits are available at credits.html; image-review.html shows all 32 catalogue images together for review. These photographs illustrate a sourcing direction; they are not Vayam inventory or proof of a particular supplier lot. The current revision uses no AI-generated imagery.
