// Builds city / state service pages into public/services/<slug>/index.html,
// a /services index page, and adds them to public/sitemap.xml.
// Run: node scripts/build_services.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SERVICES, INDUSTRIES, HARYANA_DISTRICTS, HARYANA_TOWNS, STATES } from './services_data.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public', 'services');
const SITE = 'https://www.inovix.co.in';
const PHONE = '918307967782';
const PHONE_TXT = '+91 83079 67782';
const TODAY = new Date().toISOString().slice(0, 10);

// Reuse the blog article styles so the pages match the site.
const ref = fs.readFileSync(path.join(root, 'blog/website-design-development-company-karnal/index.html'), 'utf8');
const baseCss = ref.match(/<style>([\s\S]*?)<\/style>/)[1];
const extraCss = `
  .quick-box{border:1px solid rgba(56,189,248,.3);background:rgba(56,189,248,.06);border-radius:16px;padding:20px 22px;margin:8px 0 36px}
  .quick-box h2{font-size:15px;text-transform:uppercase;letter-spacing:.08em;color:#38bdf8;margin-bottom:10px}
  .quick-box ul{list-style:none;display:grid;gap:8px}
  .quick-box li{color:#e2e8f0;font-size:15px}
  .quick-box strong{color:#fff}
  .svc-sec{margin:0 0 40px}
  .svc-sec h2{font-size:clamp(21px,3vw,26px);font-weight:800;color:#fff;margin-bottom:14px;letter-spacing:-.01em}
  .svc-sec p{color:#cbd5e1;font-size:16.5px;margin-bottom:14px}
  .svc-sec p a,.svc-sec li a{color:#38bdf8}
  .svc-list{display:grid;gap:10px;padding-left:20px;color:#cbd5e1;font-size:16px}
  .ind-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
  .ind-card{border:1px solid var(--surface-border);background:var(--surface);border-radius:14px;padding:16px 18px}
  .ind-card h3{font-size:15.5px;color:#fff;margin-bottom:6px}
  .ind-card p{font-size:14.5px;color:#a7a6a6;margin:0}
  .steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;counter-reset:s}
  .step{border:1px solid var(--surface-border);border-radius:14px;padding:16px;background:var(--surface)}
  .step b{display:block;color:#38bdf8;font-family:'JetBrains Mono',monospace;font-size:12px;margin-bottom:6px}
  .step h3{font-size:15.5px;color:#fff;margin-bottom:4px}
  .step p{font-size:14px;color:#a7a6a6;margin:0}
  .link-cloud{display:flex;flex-wrap:wrap;gap:8px}
  .link-cloud a{font-size:13.5px;color:#cbd5e1;text-decoration:none;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:6px 12px}
  .link-cloud a:hover{color:#fff;border-color:#38bdf8}
  .svc-index h2{margin-top:36px}
  .svc-index h3{font-size:15px;color:#a7a6a6;margin:18px 0 10px;text-transform:uppercase;letter-spacing:.06em}
  @media (max-width:760px){.nav-links{display:none}.topbar-wrap{padding:14px 18px}}
`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
const pick = (arr, seed, salt = '') => arr[hash(seed + salt) % arr.length];
const rotate = (arr, n) => arr.slice(n % arr.length).concat(arr.slice(0, n % arr.length));

// ---------- locations ----------
const LOC = new Map();
for (const d of HARYANA_DISTRICTS) LOC.set(d.slug, { ...d, kind: 'district', region: 'Haryana', where: `${d.name}, Haryana` });
for (const t of HARYANA_TOWNS) LOC.set(t.slug, { ...t, kind: 'town', region: 'Haryana', where: `${t.name} (${t.dist} district), Haryana` });
for (const s of STATES) LOC.set(s.slug, { ...s, kind: s.kind === 'UT' ? 'ut' : 'state', region: 'India', where: s.name });

const slugFor = (svc, loc) => svc.slugPrefix + loc.slug;
// Website pages for the 22 districts already exist as blog guides; link to those instead of duplicating.
const hasPage = (svc, loc) => !(svc.key === 'website' && loc.kind === 'district');
const urlFor = (svc, loc) => hasPage(svc, loc)
  ? `/services/${slugFor(svc, loc)}`
  : `/blog/website-design-development-company-${loc.slug}`;

const people = (loc) => {
  const labels = loc.ind.slice(0, 2).map((k) => INDUSTRIES[k].label.toLowerCase());
  return pick([
    `businesses in ${loc.name}`,
    `${labels[0]} and other businesses in ${loc.name}`,
    `local businesses across ${loc.name}`,
  ], loc.slug, 'p');
};

const bridge = (svc, loc) => {
  const remote = loc.region === 'India';
  const lines = {
    website: [
      `With many businesses competing for the same customers, a clear website with prices, photos and a WhatsApp button helps people in ${loc.name} choose you faster.`,
      `A website also works when you are busy: customers in ${loc.name} can see your work, timings and location and message you at any time.`,
    ],
    app: [
      `For growing businesses in ${loc.name}, an app or web app can replace registers, Excel sheets and long WhatsApp chats with one simple system.`,
      `Many owners in ${loc.name} manage orders and staff through calls and diaries. A simple app gives you the same information on your phone, live.`,
    ],
    marketing: [
      `Customers in ${loc.name} search things like "near me" on Google and scroll Instagram daily. Being present and active in both places brings more of them to you.`,
      `In ${loc.name}, word of mouth now happens online too: Google reviews, Instagram posts and WhatsApp forwards. We help you show up well in all three.`,
    ],
    video: [
      `Businesses in ${loc.name} that post regular short videos stay in front of customers without spending much on ads.`,
      `A 20-second reel can show your shop, product or factory in ${loc.name} better than a long text post.`,
    ],
    aivideo: [
      `For busy owners in ${loc.name}, automation means fewer missed enquiries and less time spent on repeat messages.`,
      `AI video lets businesses in ${loc.name} post regularly even when there is no time to shoot every day.`,
    ],
  };
  let s = `${loc.h} ${pick(lines[svc.key], loc.slug, svc.key)}`;
  if (remote) {
    s += ` Most of our work is done online on WhatsApp and Google Meet, so we can work with businesses anywhere in ${loc.name}.`;
    if (loc.lang && !/^Hindi$/.test(loc.lang) && ['website', 'video', 'aivideo', 'marketing'].includes(svc.key)) {
      s += ` Content can be made in English and Hindi, and ${loc.lang} versions can be added when you share the translated text.`;
    }
  } else {
    s += ` We are based in Panipat, so we understand how businesses in Haryana work and talk to customers.`;
  }
  return s;
};

const localFaq = (svc, loc) => {
  const q = `Do you work with businesses in ${loc.name}?`;
  let a;
  if (loc.slug === 'panipat') a = `Yes, Panipat is our home base. You can talk to us on WhatsApp or plan a meeting in person.`;
  else if (loc.region === 'Haryana') a = `Yes. We are based in Panipat and work with businesses across Haryana. Most work happens on WhatsApp and Google Meet, and an in-person meeting can be planned when needed.`;
  else a = `Yes. We work online with businesses all over India. Calls, demos and updates happen on WhatsApp and Google Meet, and you approve every step before anything goes live.`;
  return [q, a];
};

const whyUs = (loc) => rotate([
  'You talk directly to the people building your project, on WhatsApp, not to a sales middleman.',
  'Clear written quote before work starts. No hidden charges.',
  'You own your domain, code, content and accounts.',
  `Honest advice: if you do not need something, we say so.`,
  `Our own work is public: the free tools on <a href="/tools">inovix.co.in/tools</a> and the UniCoach platform (unicoach.com).`,
], hash(loc.slug) % 5);

// ---------- page shell ----------
function shell({ title, desc, canonical, keywords, schema, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}" />` : ''}
  <link rel="icon" type="image/png" href="/ino.png" />
  <link rel="canonical" href="${SITE}${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${SITE}${canonical}" />
  <meta property="og:image" content="${SITE}/ino.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>${baseCss}${extraCss}</style>
  ${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  ')}
</head>
<body>
  <header class="topbar-wrap">
    <a href="/" class="brand-group" aria-label="Inovix Home">
      <div class="brand-mark"><span>IX</span></div>
      <span class="brand-text">Inovix<span class="dot">.</span></span>
    </a>
    <nav class="nav-links">
      <a href="/why-inovix">Why Inovix</a>
      <a href="/work">Work</a>
      <a href="/pricing">Pricing</a>
      <a href="/services" class="active">Services</a>
      <a href="/tools">Tools <span class="badge-nav">Free</span></a>
      <a href="/blog">Blog</a>
      <a href="/contact">Contact</a>
    </nav>
    <a href="https://wa.me/${PHONE}" class="pill" target="_blank" rel="noopener noreferrer"><span>WhatsApp Us</span></a>
  </header>
  <main class="article-container">
${body}
  </main>
  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <h4>Inovix Technologies</h4>
        <p>Websites, apps, digital marketing, video editing and AI automation for businesses in Haryana and across India.</p>
        <p style="margin-top: 12px; color: #fff; font-size: 13px;">Panipat, Haryana • WhatsApp / Call: ${PHONE_TXT}</p>
      </div>
      <div class="footer-col">
        <h5>Services</h5>
        <ul>
          <li><a href="/services#website">Website Development</a></li>
          <li><a href="/services#app">App Development</a></li>
          <li><a href="/services#marketing">Digital Marketing</a></li>
          <li><a href="/services#video">Video Editing</a></li>
          <li><a href="/services#aivideo">AI Video &amp; Automation</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h5>Company</h5>
        <ul>
          <li><a href="/why-inovix">Why Inovix</a></li>
          <li><a href="/work">Work</a></li>
          <li><a href="/pricing">Pricing</a></li>
          <li><a href="/process">Process</a></li>
          <li><a href="/tools">Free Online Tools</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h5>Help</h5>
        <ul>
          <li><a href="/blog">Blog</a></li>
          <li><a href="/faq">FAQ</a></li>
          <li><a href="/contact">Contact</a></li>
          <li><a href="/privacy-policy">Privacy Policy</a></li>
          <li><a href="/terms">Terms</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${new Date().getFullYear()} Inovix Technologies. Panipat, Haryana.</span>
      <span><a href="/services" style="color:inherit">All services and locations</a></span>
    </div>
  </footer>
</body>
</html>
`;
}

const provider = {
  '@type': 'ProfessionalService',
  name: 'Inovix Technologies',
  url: SITE,
  telephone: PHONE_TXT,
  image: `${SITE}/ino.png`,
  address: { '@type': 'PostalAddress', addressLocality: 'Panipat', addressRegion: 'Haryana', addressCountry: 'IN' },
};

// ---------- service page ----------
function servicePage(svc, loc) {
  const L = loc.name;
  const slug = slugFor(svc, loc);
  const canonical = `/services/${slug}`;
  const P = people(loc);
  const seed = slug;

  const faqs = rotate(svc.faq, hash(seed) % svc.faq.length).slice(0, 5).map(([q, a]) => [q(L), a(L)]);
  faqs.splice(2, 0, localFaq(svc, loc));

  const ideas = loc.ind.map((k) => INDUSTRIES[k]).filter(Boolean);
  const otherSvcs = SERVICES.filter((s) => s.key !== svc.key);
  const nearLocs = (loc.near || []).map((s) => LOC.get(s)).filter(Boolean);
  if (nearLocs.length < 4) {
    for (const l of LOC.values()) {
      if (nearLocs.length >= 6) break;
      if (l.slug !== loc.slug && l.region === loc.region && !nearLocs.includes(l)) nearLocs.push(l);
    }
  }

  const priceLine = {
    website: 'from ₹4,999 (one-time)',
    app: 'fixed quote after a scope call; custom software from ₹49,999',
    marketing: 'monthly plan quoted after a free audit; ad spend paid by you to Google/Meta',
    video: 'per video or monthly pack, quoted from a sample clip',
    aivideo: 'per video or one-time automation setup; tool costs in your name',
  }[svc.key];

  const waText = encodeURIComponent(`Hi Inovix, I am from ${L} and want to discuss ${svc.name.toLowerCase()} for my business.`);
  const h2Why = pick([
    `Why ${svc.name.toLowerCase()} matters for businesses in ${L}`,
    `${svc.name} for ${L} businesses: what it can do for you`,
    `How ${svc.short} help businesses in ${L}`,
  ], seed, 'h2');
  const h2Ideas = pick([`Ideas for ${L}'s main industries`, `What this looks like for businesses in ${L}`, `Examples by industry in ${L}`], seed, 'h2i');

  const body = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span class="sep">/</span>
      <a href="/services">Services</a><span class="sep">/</span>
      <span class="current">${esc(svc.name)} in ${esc(L)}</span>
    </nav>
    <div class="article-meta-row">
      <span class="blog-badge">${esc(svc.name)} • ${esc(loc.region === 'Haryana' ? 'Haryana' : L)}</span>
      <span class="read-time-pill">Updated ${TODAY}</span>
    </div>
    <h1 class="article-title">${esc(svc.h1(L))}</h1>
    <div class="article-subtitle">${esc(svc.name)} for ${esc(P)}${loc.kind === 'town' ? ` (${esc(loc.dist)} district)` : ''}, by Inovix, a small tech team from Panipat, Haryana. Talk directly on WhatsApp.</div>

    <div class="quick-box">
      <h2>In short</h2>
      <ul>
        <li><strong>What:</strong> ${esc(svc.included.slice(0, 3).join('; '))}.</li>
        <li><strong>Where:</strong> ${esc(loc.where)}${loc.region === 'India' ? ' (we work online)' : ''}.</li>
        <li><strong>Price:</strong> ${esc(priceLine)}.</li>
        <li><strong>Start:</strong> WhatsApp or call <a href="https://wa.me/${PHONE}?text=${waText}" style="color:#38bdf8">${PHONE_TXT}</a>.</li>
      </ul>
    </div>

    <section class="svc-sec">
      <h2>${esc(h2Why)}</h2>
      <p>${esc(pick(svc.intro, seed, 'intro')(L, P))}</p>
      <p>${esc(bridge(svc, loc))}</p>
    </section>

    <section class="svc-sec">
      <h2>${esc(h2Ideas)}</h2>
      <div class="ind-grid">
        ${ideas.map((i) => `<div class="ind-card"><h3>${esc(i.label)}</h3><p>${esc(i[svc.key])}</p></div>`).join('\n        ')}
      </div>
    </section>

    <section class="svc-sec">
      <h2>What you get</h2>
      <ul class="svc-list">
        ${rotate(svc.included, hash(seed + 'inc') % 3).map((x) => `<li>${esc(x)}</li>`).join('\n        ')}
      </ul>
    </section>

    <section class="svc-sec">
      <h2>How we work</h2>
      <div class="steps">
        ${svc.process.map(([t, d], i) => `<div class="step"><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('\n        ')}
      </div>
    </section>

    <section class="svc-sec">
      <h2>${esc(svc.name)} price in ${esc(L)}</h2>
      <p>${svc.pricing}</p>
    </section>

    <section class="svc-sec">
      <h2>Why businesses in ${esc(L)} work with Inovix</h2>
      <ul class="svc-list">
        ${whyUs(loc).map((x) => `<li>${x}</li>`).join('\n        ')}
      </ul>
    </section>

    <div class="faq-section">
      <h3>Questions from ${esc(L)} businesses</h3>
      <div class="faq-list">
        ${faqs.map(([q, a]) => `<div class="faq-item"><div class="faq-q">${esc(q)}</div><div class="faq-a">${esc(a)}</div></div>`).join('\n        ')}
      </div>
    </div>

    <section class="svc-sec" style="margin-top:40px">
      <h2>Other services in ${esc(L)}</h2>
      <div class="link-cloud">
        ${otherSvcs.map((s) => `<a href="${urlFor(s, loc)}">${esc(s.name)} in ${esc(L)}</a>`).join('\n        ')}
      </div>
      <h2 style="margin-top:28px">${esc(svc.name)} near ${esc(L)}</h2>
      <div class="link-cloud">
        ${nearLocs.slice(0, 7).map((l) => `<a href="${urlFor(svc, l)}">${esc(svc.name)} in ${esc(l.name)}</a>`).join('\n        ')}
        <a href="/services#${svc.key}">All locations</a>
      </div>
    </section>

    <div class="article-cta">
      <h3>Talk about ${esc(svc.name.toLowerCase())} for your ${esc(L)} business</h3>
      <p>Send a WhatsApp message with what you need. You get a clear reply and a written quote, with no pressure.</p>
      <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
        <a href="https://wa.me/${PHONE}?text=${waText}" target="_blank" rel="noopener noreferrer" class="pill" style="padding: 14px 34px; font-size: 15px;"><span>WhatsApp ${PHONE_TXT} ↗</span></a>
        <a href="tel:+${PHONE}" class="back-nav-btn" style="padding: 12px 24px; font-size: 14px;">Call now</a>
      </div>
    </div>`;

  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'Service',
      name: svc.h1(L), serviceType: svc.name, description: svc.desc(L),
      areaServed: { '@type': loc.region === 'India' ? 'State' : 'City', name: L },
      provider, url: `${SITE}${canonical}`,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE}/services` },
        { '@type': 'ListItem', position: 3, name: `${svc.name} in ${L}`, item: `${SITE}${canonical}` },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];

  return shell({
    title: svc.title(L), desc: svc.desc(L), canonical,
    keywords: svc.keywords(L.toLowerCase()).join(', '),
    schema, body,
  });
}

// ---------- index page ----------
function indexPage() {
  const groups = [
    ['Haryana districts', [...LOC.values()].filter((l) => l.kind === 'district')],
    ['Haryana towns', [...LOC.values()].filter((l) => l.kind === 'town')],
    ['States and union territories', [...LOC.values()].filter((l) => l.region === 'India')],
  ];
  const body = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span class="sep">/</span><span class="current">Services</span>
    </nav>
    <h1 class="article-title">Inovix services by location</h1>
    <div class="article-subtitle">Website development, app development, digital marketing, video editing and AI video &amp; automation for businesses across Haryana and India. Pick your service and city.</div>
    <div class="svc-index">
      ${SERVICES.map((svc) => `
      <section class="svc-sec" id="${svc.key}">
        <h2>${esc(svc.name)}</h2>
        ${groups.map(([g, locs]) => `<h3>${g}</h3>
        <div class="link-cloud">${locs.map((l) => `<a href="${urlFor(svc, l)}">${esc(l.name)}</a>`).join('')}</div>`).join('\n        ')}
      </section>`).join('')}
    </div>
    <div class="article-cta">
      <h3>Not sure what you need?</h3>
      <p>Tell us about your business on WhatsApp and we will suggest the simplest option.</p>
      <a href="https://wa.me/${PHONE}" target="_blank" rel="noopener noreferrer" class="pill" style="padding: 14px 34px; font-size: 15px;"><span>WhatsApp ${PHONE_TXT} ↗</span></a>
    </div>`;
  return shell({
    title: 'Services by Location: Websites, Apps, Marketing, Video & AI | Inovix',
    desc: 'Inovix services across Haryana and India: website development, app development, digital marketing, video editing and AI video & automation. Find your city.',
    canonical: '/services', keywords: '', schema: [], body,
  });
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const urls = ['/services'];
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());
for (const svc of SERVICES) {
  for (const loc of LOC.values()) {
    if (!hasPage(svc, loc)) continue;
    const slug = slugFor(svc, loc);
    fs.mkdirSync(path.join(OUT, slug), { recursive: true });
    fs.writeFileSync(path.join(OUT, slug, 'index.html'), servicePage(svc, loc));
    urls.push(`/services/${slug}`);
  }
}

// Sitemap: drop old /services entries, append fresh ones.
const smPath = path.join(root, 'public', 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
sm = sm.replace(/\s*<url>\s*<loc>https:\/\/www\.inovix\.co\.in\/services[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
const entries = urls.map((u) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u === '/services' ? '0.8' : '0.6'}</priority>\n  </url>`).join('\n');
sm = sm.replace('</urlset>', `${entries}\n</urlset>`);
fs.writeFileSync(smPath, sm);

console.log(`Built ${urls.length - 1} service pages + index in public/services; sitemap updated.`);

// Add the floating WhatsApp button to every page (incl. the ones just written).
await (await import('./wa_float.mjs')).injectAll();
