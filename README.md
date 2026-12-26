# Vayam Global Exim

This branch is the editable source for the [business site](https://vayam-global.com/), [Analytics Studio](https://vayam-global.com/Vayam-Analytics-Dashboard/) and the four design concepts. The live GitHub Pages site still serves the root of `main`.

## Where to work

| Task | Folder or file |
| --- | --- |
| Edit the business site and enquiry form | [Vayam-Website](Vayam-Website/README.md) |
| Edit product descriptions, examples and questions | [categories.json](Vayam-Website/categories.json) |
| Work on reports, charts, Google imports or consent | [Vayam-Analytics-Dashboard](Vayam-Analytics-Dashboard/README.md) |
| View Spice House, Market Day, Global Trade and The Western Ghats | [Round 3 finalists](Vayam-Development/round-3/) · [Preview instructions](Vayam-Development/README.md) |
| Check company contact details across public pages and previews | [Business details](Vayam-Website/business.json) and [consistency tests](tests/business.cjs) |
| Change how files map to public URLs | [tools/site-files.cjs](tools/site-files.cjs) |
| Run integration checks across the projects | [tests](tests/) and [tools/verify.cjs](tools/verify.cjs) |

Keep finance, exports, credentials, personal links and business records outside this public repository. Private analytics work stays in the ignored dashboard folders. Only the files explicitly listed by the build enter the website release.

## Local workflow

Use Node.js 22 or later. The standard preview and verification scripts use Node's built-in libraries. Browser checks also use Playwright and installed Microsoft Edge. Sharp is only used for optional image preparation. With npm available, `npm install` installs the development dependencies.

Run these commands from the repository root or use the corresponding VS Code tasks.

| Command | Result |
| --- | --- |
| `node tools/preview-main.cjs` | [Website](http://127.0.0.1:8771/) and [Analytics Studio](http://127.0.0.1:8771/Vayam-Analytics-Dashboard/) |
| `node Vayam-Development/preview.cjs` | [Design studio](http://127.0.0.1:8770/), [current website](http://127.0.0.1:8770/current/) and [dashboard](http://127.0.0.1:8770/dashboard/) |
| `node Vayam-Development/tests/verify.cjs` | Verify the archived Round 3 review and its assets |
| `node tools/build.cjs` | Regenerate product pages and sitemap, then stage the public website in ignored `dist/` |
| `node tools/verify.cjs` | Check generated pages, public routes, report handling, consent and design integrity |
| `node tools/verify.cjs --browser` | Include offline browser checks with synthetic data and intercepted provider requests |

Run the build after changing category copy. Verification detects stale generated pages before it stages a release. Stop a preview with Ctrl+C.

## Verification before a release

The [source workflow](.github/workflows/verify.yml) runs the dependency-free checks on pull requests and selected source branches. It has read access and no publishing step. Run `node tools/verify.cjs --browser` locally before preparing a release. This also covers the enquiry form, dashboard imports, comparison reports and the production consent flow.

The public build uses [site-files.cjs](tools/site-files.cjs). The design export has its own [list of public review files](Vayam-Development/tools/review-files.json). Include new preview assets in that list. Check any unexpected paths flagged in an existing export directory before proceeding.

## Release boundary

This repository uses a source branch and a flat publishing branch. **Do not merge the source directory layout directly into the current GitHub Pages branch.** The domain needs `index.html`, `CNAME`, `.nojekyll`, products, privacy information and crawl metadata at the site root. The build preserves the URL prefix `/Vayam-Analytics-Dashboard/` for the dashboard and the four scripts and styles used by the business pages.

For a website release, inspect the verified contents of `dist/` and compare them against the current published tree. Use those files as the website payload at the root of the publishing branch. Keep repository-only metadata such as the branch README separate. Review obsolete paths and the resulting diff before publishing. The build and tests never update GitHub or the hosted review.

The [four-design review](https://vayam-design-review-r3-op8o5e.nandish072.chatgpt.site/) is a separate snapshot. [Review export instructions](Vayam-Development/SHARING.md) cover that workflow. Direct Google access still depends on the authorised account. The offline checks do not request visitor reports.

## History

| Saved version | Contents |
| --- | --- |
| [Live baseline](https://github.com/Nandish-go/Vayam-Global-Exim/tree/845444c97b0dd41939e0155ede039925f58b6c11) | Business website and Analytics Studio before the combined design |
| [Four finalists](https://github.com/Nandish-go/Vayam-Global-Exim/tree/231bfe6056c5f0477c110ac1451aa10afa938fd0/Vayam-Development) | Round 3 gallery with all four original designs |

These links point to fixed commits. Keep previews on the source branch.
