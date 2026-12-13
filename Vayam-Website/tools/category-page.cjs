// Business copy lives in categories.json. This template renders one product page.
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

module.exports = function renderCategory(c, categories, url) {
  const json = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': url, name: c.name, url, description: c.intro,
        isPartOf: {'@id': 'https://vayam-global.com/#website'},
        about: {'@id': 'https://vayam-global.com/#organization'}
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: 'Vayam Global Exim', item: 'https://vayam-global.com/'},
          {'@type': 'ListItem', position: 2, name: c.name, item: url}
        ]
      }
    ]
  };
  return [
    `<!doctype html>`,
    `<html lang="en">`,
    `<head>`,
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<meta name="robots" content="index,follow,max-image-preview:large">`,
    `<meta name="referrer" content="strict-origin-when-cross-origin">`,
    `<title>${escape(c.name)} | Vayam Global Exim</title>`,
    `<meta name="description" content="${escape(c.intro)}">`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="icon" href="/assets/images/vayam-logo.png">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escape(c.name)} | Vayam Global Exim">`,
    `<meta property="og:description" content="${escape(c.intro)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="https://vayam-global.com/assets/images/${c.image}-640.webp">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<link rel="stylesheet" href="/assets/css/category.css">`,
    `<link rel="stylesheet" href="/Vayam-Analytics-Dashboard/integration/analytics-consent.css">`,
    `<script type="application/ld+json">${JSON.stringify(json)}</script>`,
    `<script defer src="/Vayam-Analytics-Dashboard/integration/analytics-config.js"></script>`,
    `<script defer src="/Vayam-Analytics-Dashboard/integration/measurement-schema.js"></script>`,
    `<script defer src="/Vayam-Analytics-Dashboard/integration/analytics.js"></script>`,
    `</head>`,
    `<body>`,
    `<header><a href="/">Vayam Global Exim</a><a href="tel:+918660720580">+91 86607 20580</a><a href="mailto:info@vayam-global.com">info@vayam-global.com</a></header>`,
    `<main class="wrap">`,
    `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#products">Products</a> / ${escape(c.name)}</nav>`,
    `<section class="hero" id="home"><div><span class="eyebrow">INDIAN FOOD SOURCING · BENGALURU</span>`,
    `<h1>${escape(c.name)}</h1>`,
    `<p>${escape(c.intro)}</p><a class="cta" href="/#contact" data-product="${escape(c.group)}">Discuss your requirement →</a>`,
    `</div>`,
    `<img src="/assets/images/${c.image}-640.webp" alt="${escape(c.name)} — illustrative sourcing photograph" width="640" height="427" fetchpriority="high">`,
    `<p class="note">Illustrative photograph; not a representation of a particular stock lot or Vayam-owned facility.</p>`,
    `</section>`,
    `<section id="products">`,
    `<h2>Products and sourcing directions</h2>`,
    `<ul class="chips">${c.examples.map(x=>`<li>${escape(x)}</li>`).join('')}</ul>`,
    `<p>${escape(c.detail)}</p>`,
    `</section>`,
    `<div class="grid">`,
    `<section class="panel" id="process">`,
    `<h2>What to include in your enquiry</h2>`,
    `<ul>${c.questions.map(x=>`<li>${escape(x)}</li>`).join('')}</ul><a href="/#contact">Open the sourcing enquiry form →</a>`,
    `</section>`,
    `<section class="panel" id="quality">`,
    `<h2>Before an order is confirmed</h2>`,
    `<p>Availability, specification, supplier, packing, price and delivery terms are confirmed for the particular enquiry. Tell us the destination country and any required testing or documentation.</p>`,
    `<p>Samples, certifications and destination compliance need to be assessed for the specific product and transaction. Product names here do not imply guaranteed stock or approval in every market.</p>`,
    `</section>`,
    `</div>`,
    `<section id="contact">`,
    `<h2>Discuss sourcing for your destination</h2>`,
    `<p>International buyers can contact Vayam in English with their product list, intended use, quantity and destination. We will work through sourcing feasibility and the next details needed for a quotation.</p><a class="cta" href="mailto:info@vayam-global.com">Email your product list</a>`,
    `</section>`,
    `<section>`,
    `<h2>Explore other categories</h2>`,
    `<div class="related">${categories.filter(x=>x.slug!==c.slug).map(x=>`<a href="/products/${x.slug}/">${escape(x.name)}</a>`).join('')}</div>`,
    `</section>`,
    `</main>`,
    `<footer class="wrap">`,
    `<div class="copyright"><a href="/">Vayam Global Exim</a><a href="/privacy.html">Privacy and analytics</a><span>Bengaluru, Karnataka, India</span>`,
    `</div>`,
    `</footer>`,
    `</body>`,
    `</html>`
  ].join('');
}
