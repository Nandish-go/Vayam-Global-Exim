# Share the finalists

[Open the Round 3 review](https://vayam-design-review-r3-op8o5e.nandish072.chatgpt.site/). The separate review site has its own deployment. A Git commit here does not update either published site.

Run `node Vayam-Development/tools/export-review.cjs <absolute-path-to-a-new-empty-directory>` from the source branch. This copies only [the review manifest](tools/review-files.json) and crawler guidance into the output's dist folder. Exclude local metadata, tools, reports and business records. Review the export before any deployment.

The gallery includes links that open WhatsApp and an embedded Google map. Drafts are prepared locally. Only use fictional examples for testing.