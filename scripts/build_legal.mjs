// Builds /privacy-policy and /terms as static pages (needed for Google AdSense and good practice).
// Uses public/services/index.html (built by build_services.mjs) as the page shell. Safe to re-run.
//   node scripts/build_legal.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.inovix.co.in';
const UPDATED = '24 December 2026';
const tpl = fs.readFileSync(path.join(ROOT, 'public/services/index.html'), 'utf8');

const pages = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy | Inovix Technologies',
    desc: 'How Inovix Technologies (inovix.co.in) collects, uses and protects information when you use our website, free tools and services.',
    h1: 'Privacy Policy',
    body: `
    <p>Last updated: ${UPDATED}</p>
    <p>This policy explains what information Inovix Technologies ("Inovix", "we", "us"), Panipat, Haryana, India, collects when you use <strong>inovix.co.in</strong>, our free tools and our services, and how we use it. Contact: WhatsApp / phone +91 83079 67782.</p>

    <h2>1. Information you give us</h2>
    <ul>
      <li><strong>Enquiries:</strong> when you message us on WhatsApp, call us or fill a form, we receive your name, phone number and the details you share. We use them only to reply and to provide the service you asked about.</li>
      <li><strong>Digital visiting cards:</strong> when you create a card, the details you enter (business name, phone, address, links, logo) are stored so the card can be shown at its public link. Anyone with the link can see the card. You can edit it with your secret edit link, or ask us to delete it.</li>
    </ul>

    <h2>2. Free tools</h2>
    <ul>
      <li>Most tools (GST invoice maker, rent receipt and salary slip generators, calculators, image and text tools) run in your browser. The details you type are not sent to our server. Some tools remember your own details on your device (browser storage) so you do not have to type them again.</li>
      <li><strong>Share links:</strong> when you press "Share link", the document's details are packed inside the link itself. They are not stored on our server, but anyone you send the link to can see them.</li>
      <li><strong>Website audit:</strong> when you check a website, our server reads that public web page to produce the report. We do not store the report.</li>
    </ul>

    <h2>3. Information collected automatically</h2>
    <ul>
      <li>Our hosting provider (Vercel) keeps standard server logs, such as IP address, browser type and pages requested, for security and to keep the site running.</li>
      <li>We use Google Search Console to understand how the site appears in Google search. It gives us summary data, not your personal details.</li>
    </ul>

    <h2>4. Cookies and advertising</h2>
    <p>We may show ads from <strong>Google AdSense</strong> on some pages. Google and its partners use cookies to show ads based on your visits to this and other websites. You can turn off personalised ads in <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ad Settings</a>, and learn more at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">how Google uses information from sites that use its services</a>. Other third-party vendors may also use cookies to serve ads; you can opt out of some of them at <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">aboutads.info</a>.</p>

    <h2>5. Sharing</h2>
    <p>We do not sell your personal information. We share it only with service providers that help us run the website and services (for example hosting and database providers), when you ask us to, or when the law requires it.</p>

    <h2>6. Keeping and deleting data</h2>
    <p>We keep enquiry details only as long as needed to help you and for our records. To ask us to delete your information or a visiting card, message us on WhatsApp at +91 83079 67782.</p>

    <h2>7. Children</h2>
    <p>Our website and services are meant for businesses and adults. We do not knowingly collect information from children.</p>

    <h2>8. Changes</h2>
    <p>We may update this policy. The date at the top shows the latest version.</p>`,
  },
  {
    slug: 'terms',
    title: 'Terms of Use | Inovix Technologies',
    desc: 'Terms for using inovix.co.in, its free tools and Inovix Technologies services.',
    h1: 'Terms of Use',
    body: `
    <p>Last updated: ${UPDATED}</p>
    <p>By using <strong>inovix.co.in</strong> and its free tools you agree to these terms. Inovix Technologies, Panipat, Haryana, India. Contact: WhatsApp +91 83079 67782.</p>

    <h2>1. Free tools</h2>
    <ul>
      <li>The free tools are provided "as is" for general use. We try to keep calculations and formats correct, but you are responsible for checking documents before you use them. Tax rates, GST rules, HRA and payroll rules can change, so confirm important details with your CA.</li>
      <li>Only create documents (invoices, rent receipts, salary slips) that are true. Do not use the tools to make false or misleading documents.</li>
      <li>Do not misuse the tools, for example by trying to overload them or using them to harm other websites.</li>
    </ul>

    <h2>2. Digital visiting cards</h2>
    <ul>
      <li>You are responsible for the information on your card and must have the right to use any name, logo or photo you add.</li>
      <li>Cards must not contain false, illegal, hateful or misleading content. We may remove cards that break these rules or are reported.</li>
      <li>Keep your edit link safe. Anyone with it can change your card.</li>
    </ul>

    <h2>3. Content and advice</h2>
    <p>Articles and guides on this site are general information, not legal, tax or financial advice. Results from websites, SEO or marketing depend on many things we do not control, so we do not guarantee rankings, leads or sales.</p>

    <h2>4. Paid services</h2>
    <p>Paid work (websites, apps, marketing and software) is agreed in a written quote that lists the scope, price, timeline and payment terms. That quote applies to the project.</p>

    <h2>5. Liability</h2>
    <p>To the extent the law allows, Inovix is not liable for indirect losses arising from use of the free tools or website content.</p>

    <h2>6. Changes</h2>
    <p>We may update these terms. The date at the top shows the latest version. See also our <a href="/privacy-policy">Privacy Policy</a>.</p>`,
  },
];

for (const p of pages) {
  let h = tpl;
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${p.title}</title>`);
  h = h.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${p.desc}" />`);
  h = h.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE}/${p.slug}" />`);
  h = h.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${p.title}" />`);
  h = h.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${p.desc}" />`);
  h = h.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE}/${p.slug}" />`);
  h = h.replace(/<main class="article-container">[\s\S]*?<\/main>/, `<main class="article-container">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><span class="current">${p.h1}</span></nav>
    <h1 class="article-title">${p.h1}</h1>
    <section class="svc-sec legal">${p.body}
    </section>
  </main>`);
  h = h.replace('</style>', '  .legal h2{margin-top:28px}.legal ul{padding-left:20px;color:#cbd5e1;display:grid;gap:8px;font-size:16px}.legal a{color:#38bdf8}\n  </style>');
  if (!h.includes(p.h1) || h.includes('Inovix services by location</h1>')) throw new Error('template replace failed: ' + p.slug);
  const dir = path.join(ROOT, 'public', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), h);
  console.log('built /' + p.slug);
}

// Sitemap entries (idempotent)
const sm = path.join(ROOT, 'public', 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8');
for (const p of pages) {
  const loc = `${SITE}/${p.slug}`;
  if (!x.includes(`<loc>${loc}</loc>`)) x = x.replace('</urlset>', `  <url>\n    <loc>${loc}</loc>\n    <lastmod>2026-12-24</lastmod>\n    <priority>0.3</priority>\n  </url>\n</urlset>`);
}
fs.writeFileSync(sm, x);
