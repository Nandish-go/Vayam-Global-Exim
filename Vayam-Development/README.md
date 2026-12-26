# Vayam website finalists

Open [the gallery](index.html) in a browser after checking out this branch, or run `node Vayam-Development/preview.cjs` from the repository root and visit http://127.0.0.1:8770/. No build is required.

| Design | Entry | Interaction |
| --- | --- | --- |
| 01 Spice House | [01.html](01.html) | Seven selectable spices |
| 02 Market Day | [02.html](02.html) | South Indian market and blend guide |
| 03 Global Trade | [03.html](03.html) | Quick ordering across categories |
| 08 The Western Ghats | [08.html](08.html) | Illustrated cardamom guide |

This is the four-design snapshot shared for review from commit `432b483` of the separate Sites project. The designs use common assets, so keep the files together. See [credits](credits.html) for artwork and licences. The gallery's saved choices stay in the browser. Order drafts clear on reload. WhatsApp links open a real chat.

The `finalists/round-3` tag preserves this review. The live website and Analytics Studio are preserved independently in `baseline/live-before-combined` at `845444c`. The branch preview also serves the current business site at `/current/` and the test dashboard at `/dashboard/`. These routes are excluded from the review export.

Run `node tools/verify.cjs --browser` before changing the review. The live product generator depends on [business.json](shared/business.json) and the original photographs in `assets/images/`. Leave these available when replacing designs. See [sharing](SHARING.md) for export details.