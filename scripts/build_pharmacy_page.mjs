// Builds /pharmacy-price-disclosure: landing page + live sample for the UP hospital-pharmacy
// medicine price disclosure requirement (Dec 2026). Uses public/services/index.html as the shell.
//   node scripts/build_pharmacy_page.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.inovix.co.in';
const SLUG = 'pharmacy-price-disclosure';
const URL_ = `${SITE}/${SLUG}`;
const WA = '918307967782';
const tpl = fs.readFileSync(path.join(ROOT, 'public/services/index.html'), 'utf8');

const title = 'Hospital Pharmacy Medicine Price Disclosure Page + QR Code (UP) | Inovix';
const desc = 'Medicine price list page and counter QR code for hospital pharmacies in Uttar Pradesh: purchase and selling price of each medicine, searchable, easy Excel updates. Ready in 2–3 days.';
const waText = encodeURIComponent('Hi Inovix, I saw your pharmacy price disclosure page. I want a price list page + QR code for our hospital pharmacy.');

// Clearly fictional sample rows for the demo.
const sample = [
  ['Paracetamol 500 mg', 'Tablet (strip of 10)', 'ABC Pharma', 9.5, 14],
  ['Amoxicillin 500 mg', 'Capsule (strip of 10)', 'XYZ Labs', 58, 82],
  ['Pantoprazole 40 mg', 'Tablet (strip of 15)', 'ABC Pharma', 62, 95],
  ['Cetirizine 10 mg', 'Tablet (strip of 10)', 'MNO Healthcare', 11, 18],
  ['Metformin 500 mg', 'Tablet (strip of 20)', 'XYZ Labs', 24, 38],
  ['ORS Powder', 'Sachet 21.8 g', 'MNO Healthcare', 15, 21],
  ['Normal Saline 0.9%', 'IV bottle 500 ml', 'PQR Infusions', 21, 32],
  ['Azithromycin 500 mg', 'Tablet (strip of 3)', 'ABC Pharma', 48, 71],
];
const rows = sample.map(([n, f, m, p, s]) => `<tr><td>${n}</td><td>${f}</td><td>${m}</td><td class="r">₹${p.toFixed(2)}</td><td class="r">₹${s.toFixed(2)}</td></tr>`).join('');

const faq = [
  ['Is a medicine price disclosure page mandatory in Uttar Pradesh?', 'In December 2026 the UP government directed hospital pharmacies to publicly show the purchase and selling prices of medicines through websites and QR codes, with FSDA inspections (reported by BW Healthcare World). Please confirm the exact requirements for your hospital with the FSDA office or your consultant; we build the page and QR code.'],
  ['What does Inovix deliver?', 'A mobile-friendly price list page on your website (or a separate page if you have no website) with medicine name, form/pack, manufacturer, purchase price and selling price, a search box, last-updated date, and a printable QR code for the pharmacy counter.'],
  ['How do we update prices?', 'Send us your updated Excel or CSV sheet on WhatsApp and we update the page, or we can set up a simple upload for your staff. Updates are covered by our ₹500/month care plan.'],
  ['How long does it take and what does it cost?', 'Usually 2–3 working days after we receive your medicine list. Setup starts at ₹4,999 (one-time) and updates are ₹500/month. Large lists or custom features are quoted after seeing your data.'],
  ['We already have a website. Can you add it there?', 'Yes. We can add the price list page to your existing website or host it on a sub-page and link it from your site and the QR code.'],
];

const body = `
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/services">Services</a><span class="sep">/</span><span class="current">Pharmacy price disclosure</span></nav>
    <div class="article-meta-row"><span class="blog-badge">Uttar Pradesh • Hospital pharmacies</span></div>
    <h1 class="article-title">Medicine Price Disclosure Page + QR Code for Hospital Pharmacies (UP)</h1>
    <div class="article-subtitle">A searchable price list of your medicines (purchase and selling price) on the web, plus a QR code for your pharmacy counter. Ready in 2–3 working days.</div>

    <div class="quick-box">
      <h2>In short</h2>
      <ul>
        <li><strong>Why:</strong> In Dec 2026 the UP government directed hospital pharmacies to show medicine purchase and selling prices through websites and QR codes, with FSDA inspections (<a href="https://www.bwhealthcareworld.com/article/up-mandates-hospitals-to-disclose-medicine-purchase-and-selling-prices-636738" target="_blank" rel="noopener" style="color:#38bdf8">news report</a>).</li>
        <li><strong>What you get:</strong> price list page + search + last-updated date + counter QR code.</li>
        <li><strong>Price:</strong> setup from ₹4,999, updates ₹500/month.</li>
        <li><strong>Start:</strong> send your medicine list (Excel) on WhatsApp <a href="https://wa.me/${WA}?text=${waText}" style="color:#38bdf8">+91 83079 67782</a>.</li>
      </ul>
    </div>

    <section class="svc-sec">
      <h2>Live sample (fictional data)</h2>
      <p>This is how your patients will see the page. Names and prices below are made up for the demo.</p>
      <div class="ph-card">
        <div class="ph-head"><div><b>Sample Hospital Pharmacy</b><div class="ph-muted">Medicine price list · Last updated: 27 Dec 2026</div></div>
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&data=${encodeURIComponent(URL_)}" alt="QR code to this price list" width="96" height="96" loading="lazy"></div>
        <input id="phSearch" class="tool-input" placeholder="Search medicine…" aria-label="Search medicine" style="width:100%;margin:12px 0">
        <div class="ph-scroll"><table class="ph-table"><thead><tr><th>Medicine</th><th>Form / pack</th><th>Manufacturer</th><th class="r">Purchase price</th><th class="r">Selling price</th></tr></thead><tbody id="phRows">${rows}</tbody></table></div>
        <div class="ph-muted" style="margin-top:8px">Prices include applicable taxes. For queries contact the pharmacy counter.</div>
      </div>
    </section>

    <section class="svc-sec">
      <h2>What we set up for your hospital</h2>
      <ul class="svc-list">
        <li>Price list page with medicine name, form/pack, manufacturer, purchase price and selling price</li>
        <li>Search box so patients can find a medicine quickly on their phone</li>
        <li>"Last updated" date shown on the page</li>
        <li>Printable QR code (A4 / A5 poster) for the pharmacy counter that opens the page</li>
        <li>Added to your existing website, or a hosted page if you do not have one</li>
        <li>Easy updates: send a new Excel sheet on WhatsApp</li>
      </ul>
    </section>

    <section class="svc-sec">
      <h2>How it works</h2>
      <div class="steps">
        <div class="step"><b>STEP 1</b><h3>Send your list</h3><p>Share your current medicine list in Excel or CSV on WhatsApp.</p></div>
        <div class="step"><b>STEP 2</b><h3>We build the page</h3><p>Price list page with search, on your site or a hosted page.</p></div>
        <div class="step"><b>STEP 3</b><h3>QR for the counter</h3><p>We send a print-ready QR poster for the pharmacy.</p></div>
        <div class="step"><b>STEP 4</b><h3>Keep it updated</h3><p>Send updated sheets anytime; we update the page.</p></div>
      </div>
    </section>

    <section class="svc-sec">
      <h2>Price</h2>
      <p>Setup starts at <strong>₹4,999</strong> (one-time) and price updates are <strong>₹500/month</strong>. Very large lists, multiple branches or a staff upload panel are quoted after we see your data. Domain and hosting, if needed, are in your name at actual cost.</p>
      <p style="font-size:14px;color:#94a3b8">Note: we build the page and QR code. Please confirm the exact FSDA requirements for your hospital with the FSDA office or your consultant; we do not give legal advice.</p>
    </section>

    <div class="faq-section">
      <h3>Questions</h3>
      <div class="faq-list">
        ${faq.map(([q, a]) => `<div class="faq-item"><div class="faq-q">${q}</div><div class="faq-a">${a}</div></div>`).join('\n        ')}
      </div>
    </div>

    <div class="article-cta">
      <h3>Need a price list page + QR for your hospital pharmacy?</h3>
      <p>Send your medicine list on WhatsApp. You get a clear quote and a sample in your hospital's name.</p>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
        <a href="https://wa.me/${WA}?text=${waText}" target="_blank" rel="noopener noreferrer" class="pill" style="padding:14px 34px;font-size:15px"><span>WhatsApp +91 83079 67782 ↗</span></a>
      </div>
    </div>
    <script>
      (function(){var i=document.getElementById('phSearch');var rows=[].slice.call(document.querySelectorAll('#phRows tr'));i.addEventListener('input',function(){var q=i.value.toLowerCase();rows.forEach(function(r){r.style.display=r.textContent.toLowerCase().indexOf(q)>-1?'':'none';});});})();
    </script>`;

const css = `
  .ph-card{background:#fff;color:#111;border-radius:16px;padding:18px;margin-top:10px}
  .ph-head{display:flex;justify-content:space-between;gap:12px;align-items:center}
  .ph-head b{font-size:17px}
  .ph-muted{color:#555;font-size:13px}
  .ph-card .tool-input{background:#f4f4f5;color:#111;border:1px solid #d4d4d8;border-radius:10px;padding:11px 14px;font-size:15px}
  .ph-scroll{overflow-x:auto}
  .ph-table{width:100%;border-collapse:collapse;font-size:14px;min-width:560px}
  .ph-table th,.ph-table td{border-bottom:1px solid #e4e4e7;padding:9px 8px;text-align:left}
  .ph-table th{background:#f4f4f5;font-size:12px;text-transform:uppercase}
  .ph-table .r{text-align:right}
`;

const schema = [
  { '@context': 'https://schema.org', '@type': 'Service', name: 'Hospital pharmacy medicine price disclosure page and QR code', serviceType: 'Website development', areaServed: { '@type': 'State', name: 'Uttar Pradesh' }, provider: { '@type': 'ProfessionalService', name: 'Inovix Technologies', url: SITE, telephone: '+91 83079 67782' }, url: URL_ },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];

let h = tpl;
h = h.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
h = h.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${desc}" />`);
h = h.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${URL_}" />`);
h = h.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`);
h = h.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${desc}" />`);
h = h.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${URL_}" />`);
h = h.replace('</style>', css + '  </style>\n  ' + schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  '));
h = h.replace(/<main class="article-container">[\s\S]*?<\/main>/, `<main class="article-container">${body}\n  </main>`);
if (!h.includes('Sample Hospital Pharmacy')) throw new Error('template replace failed');
fs.mkdirSync(path.join(ROOT, 'public', SLUG), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', SLUG, 'index.html'), h);

const sm = path.join(ROOT, 'public', 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
if (!x.includes(`<loc>${URL_}</loc>`)) x = x.replace('</urlset>', `  <url>\n    <loc>${URL_}</loc>\n    <lastmod>2026-12-27</lastmod>\n    <priority>0.8</priority>\n  </url>\n</urlset>`);
fs.writeFileSync(sm, x);
console.log('built /' + SLUG);
