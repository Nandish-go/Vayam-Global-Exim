'use strict';
const v=Number(document.body.dataset.v),{products:P,icons,biz:B}=window.catalogue;
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
const num=n=>String(n).padStart(2,'0');
const pic=(i,alt='',cls='',priority=false)=>`<img src="assets/${typeof i==='number'?P[i].image:i}" class="${cls}" alt="${alt}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`;
const cats={all:'All products',whole:'Whole spices',ground:'Ground spices',blends:'Masalas & blends',staples:'Rice & staples',packaged:'Packaged foods',private:'Private label & mixed orders'};
const notes=[
'Pod size, colour, moisture and the percentage of split pods',
'Berry density, size, moisture and cleaning method',
'Seed size, purity, colour and moisture',
'Seed colour, size and whether split seeds are acceptable',
'Variety, heat level, stem preference and tolerance for breakage',
'Bud size, intact heads and the proportion of loose stems',
'Species, quill or cut form and desired length',
'Seed size, colour, sweetness and intended use',
'Seed colour, uniformity, purity and moisture',
'Seed colour, size, purity and intended use',
'Colour, curcumin target if required, and grind size',
'Heat range, colour and fineness of the grind',
'Fineness, aroma and the flavour reference for your recipe',
'Roasted or unroasted cumin, aroma and grind size',
'Grind, pungency and intended use',
'Spice profile, roast level and salt preference',
'Rice variety, recipe style and serving size',
'Food application, dosage and flavour reference',
'Chilli level, pulse content and ingredient restrictions',
'Intended use, ingredient restrictions and ownership of the recipe',
'Variety, raw or parboiled processing, ageing and broken grain limit',
'Raw, steamed or parboiled rice, grain size and broken grain limit',
'Pulse type, whole or split form, colour and defect tolerance',
'Grain variety, polishing, cleaning and moisture limits',
'Product range, pack size, shelf life and label language',
'Variety, net weight, retail unit and units per case',
'Product list, pack sizes, quantities and sales channel',
'Reference product, ingredients, target shelf life and pack format',
'Recipe, label language, unit weight and artwork status',
'Kitchen application, pack size, inner liner and case quantity',
'Pack material, dimensions, closure and outer carton requirements',
'Item quantities, mixed case needs and delivery window'
];
const formNames=['Whole pods','Whole berries','Whole seeds','Whole seeds','Dried pods','Dried buds','Sticks or cuts','Whole seeds','Whole seeds','Whole seeds','Powder','Powder','Powder','Powder','Powder','Spice blend','Spice blend','Seasoning','Spice blend','Custom recipe','Long grain','Medium grain','Whole or split','Grain','Retail packs','Retail packs','Case assortment','Custom range','Retail packs','Bulk packs','Custom format','Mixed order'];
const go=icon('ArrowUpRight'),arrow=icon('ArrowRight'),down=icon('ArrowDown');
const btn=(a,t,c='btn')=>`<button class="${c}" data-act="${a}">${t}</button>`;
const circle=(a,i,t)=>`<button type="button" class="circle" aria-label="${t}" title="${t}" data-act="${a}">${icon(i)}</button>`;
const browse=(t='Explore products')=>`<a class="btn" href="#products">${t} ${arrow}</a>`;
const quote=(t='Start an enquiry',cls='inline')=>btn('brief',t+' '+go,cls);
const controls=()=>`<div class="controls">${circle('back','ArrowLeft','Previous feature')}${circle('next','ArrowRight','Next feature')}</div>`;
const floral=`<svg viewBox="-50 -50 100 100" class="flower" fill="currentColor" aria-hidden="true">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0 -47Q-18 -26 0 -12Q18 -26 0 -47ZM0 -42Q10 -26 0 -19Q-10 -26 0 -42Z" fill-rule="evenodd"/>`).join('')}<circle r="8"/></svg>`;
const phases=[
 ['ClipboardList','Your requirement','Tell us the product, quantity, destination and pack size. A reference sample or a target specification helps us narrow the search.'],
 ['Handshake','Supplier options','We check which suppliers can meet the specification, what quantities they can offer and how soon they can prepare the order.'],
 ['ClipboardCheck','Samples & checks','Agree on the reference sample, test results or inspection you need before confirming the order. We check availability and costs first.'],
 ['PackageCheck','Packing & terms','Confirm the price, delivery terms, label details, pack sizes and outer cartons together. For mixed orders we check whether items can travel together.'],
 ['Ship','Export coordination','We coordinate the shipment and the agreed commercial, origin and transport documents with the parties handling the order.']
];
const qa=[
 ['Can I ask for something outside the catalogue?','Yes. Choose “Other product” in your enquiry and describe the item, intended use and approximate quantity. We’ll check whether we can source it.'],
 ['What is the minimum order?','Minimums depend on the supplier, product and pack size. Share an estimate for each line so we can check the order as a whole.'],
 ['Can I use my own label?','We can explore retail and food-service formats. Include the pack size, destination, label language and any artwork requirements. We’ll check feasibility with the supplier.'],
 ['Can I combine products in one shipment?','Yes, you can send one list. We’ll check supplier minimums, packing compatibility and shipping costs before confirming whether consolidation makes sense.'],
 ['Can I request samples or test reports?','Let us know which checks you need. We can discuss samples, testing or supporting records where available and agree on any costs before proceeding.'],
 ['Where can you deliver?','Send your country and preferred port or city. We check the product, local import requirements, packing and transport options for that destination before quoting.']
];
const processBlock=`<section id="process" class="section process"><div class="wrap steps"><div><div class="kicker">How we source</div><h2>${v===3?'From enquiry to shipment':v===8?'One list. <em>Five steps.</em>':'From your brief to export'}</h2><p>Start with the items you need, an estimated quantity and a destination. We’ll check what suppliers can offer and come back with the details you need to decide.</p>${quote('Build an enquiry','btn')}</div><div>${phases.map(([ic,k,d],i)=>`<details ${i===0?'open':''}><summary><small>0${i+1}</small>${icon(ic,23)} ${k} ${icon('ChevronDown')}</summary><p>${d}</p></details>`).join('')}</div></div></section>`;
const about=`<section id="about" class="wrap section steps about"><div>${pic(v===8?'images/main-spices.jpg':'land.webp',v===8?'Spice selection':'Illustration of terraced farmland in India')}<small>${v===8?'Spices from the catalogue':'Illustration of the Western Ghats'}</small></div><div><div class="kicker">About Vayam</div><h2>One point of contact in India.</h2><p>From our office in Bengaluru, we help importers, distributors and food businesses buy Indian spices, staples and packaged foods. If your order spans several suppliers, we check whether the goods can be packed and shipped together.</p><dl>${[['GSTIN',B.gst],['IEC',B.iec],['Udyam',B.udyam]].map(([k,val])=>`<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl></div></section>`;
const faq=`<section id="faq" class="wrap section steps"><div><div class="kicker">Buyer support</div><h2>Common questions</h2></div><div>${qa.map(([q,a])=>`<details><summary>${q}${icon('ChevronDown')}</summary><p>${a}</p></details>`).join('')}</div></section>`;

const office="<div class=\"address\">\n          <div class=\"address-copy\">\n            <span class=\"address-eyebrow\">Registered office</span>\n            <h3>Bengaluru, Karnataka</h3>\n            <p>#206, DS-MAX Splendid, Ullal Main Road, Bharath Nagar 2nd Phase, BEL Layout, Near KLE Law College, Bengaluru – 560091, Karnataka, India</p>\n            <a class=\"map-link\" href=\"https://www.google.com/maps/search/?api=1&query=%23206%2C+DS-MAX+Splendid%2C+Ullal+Main+Road%2C+Bharath+Nagar+2nd+Phase%2C+BEL+Layout%2C+Near+KLE+Law+College%2C+Bengaluru+560091%2C+Karnataka%2C+India\" target=\"_blank\" rel=\"noopener\">Open in Google Maps ↗</a>\n          </div>\n          <div class=\"address-map\" aria-label=\"Map preview of the registered Bengaluru office\">\n            <iframe\n              title=\"Vayam Global Exim registered office map\"\n              src=\"https://www.google.com/maps?q=DS-MAX%20Splendid%2C%20Ullal%20Main%20Road%2C%20Bharath%20Nagar%202nd%20Phase%2C%20BEL%20Layout%2C%20Bengaluru%20560091%2C%20Karnataka%2C%20India&output=embed\"\n              loading=\"lazy\"\n              referrerpolicy=\"no-referrer-when-downgrade\"\n              allowfullscreen>\n            </iframe>\n          </div>\n        </div>";
