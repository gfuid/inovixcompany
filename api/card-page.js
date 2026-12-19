// Public digital visiting card: /card/:slug  ->  /api/card-page?slug=:slug
// ?format=vcf returns a contact file (Save contact button).
import { notConfigured, getCard, updateCard, isValidSlug, esc } from './_cards.js';

const SITE = 'https://www.inovix.co.in';

function vcf(slug, d) {
  const line = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
  return [
    'BEGIN:VCARD', 'VERSION:3.0',
    `FN:${line(d.person || d.name)}`,
    d.person ? `ORG:${line(d.name)}` : '',
    d.role ? `TITLE:${line(d.role)}` : '',
    d.phone ? `TEL;TYPE=CELL:${d.phone}` : '',
    d.whatsapp && d.whatsapp !== d.phone ? `TEL;TYPE=WORK:${d.whatsapp}` : '',
    d.email ? `EMAIL:${d.email}` : '',
    d.address ? `ADR;TYPE=WORK:;;${line(d.address)};;;;` : '',
    d.website ? `URL:${d.website}` : `URL:${SITE}/card/${slug}`,
    'END:VCARD',
  ].filter(Boolean).join('\r\n');
}

const waNum = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };

function page(slug, d) {
  const url = `${SITE}/card/${slug}`;
  const title = d.name + (d.tagline ? ' – ' + d.tagline : '');
  const desc = [d.tagline, d.address, d.phone ? 'Call ' + d.phone : ''].filter(Boolean).join(' · ').slice(0, 160) || `${d.name} – digital visiting card`;
  const wa = d.whatsapp || d.phone;
  const services = d.services ? d.services.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 20) : [];
  const btn = (href, label, icon, primary, attrs = '') => href ? `<a class="b${primary ? ' p' : ''}" href="${esc(href)}" ${attrs}><span>${icon}</span>${label}</a>` : '';
  const social = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['website', 'Website']]
    .filter(([k]) => d[k]).map(([k, l]) => `<a href="${esc(d[k])}" target="_blank" rel="noopener nofollow">${l}</a>`).join('');
  const shareTxt = encodeURIComponent(`${d.name} – contact card: ${url}`);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="robots" content="noindex, follow" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="profile" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/ino.png" />
<meta name="theme-color" content="${esc(d.color)}" />
<link rel="icon" type="image/png" href="/ino.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>
  :root{--c:${esc(d.color)};--ink:#0f172a;--muted:#64748b;--bg:#f1f5f9;--card:#fff;--line:#e2e8f0}
  @media (prefers-color-scheme:dark){:root{--ink:#f1f5f9;--muted:#94a3b8;--bg:#0b1120;--card:#111827;--line:#1f2937}}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Manrope,system-ui,sans-serif;background:var(--bg);color:var(--ink);min-height:100vh;padding:0 0 40px}
  .hero{background:var(--c);height:130px}
  .wrap{max-width:460px;margin:-80px auto 0;padding:0 16px}
  .card{background:var(--card);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.12);padding:24px 20px;text-align:center}
  .logo{width:92px;height:92px;border-radius:22px;margin:-70px auto 12px;background:var(--card);border:4px solid var(--card);box-shadow:0 6px 20px rgba(0,0,0,.15);display:grid;place-items:center;overflow:hidden;font-weight:800;font-size:34px;color:var(--c)}
  .logo img{width:100%;height:100%;object-fit:cover}
  h1{font-size:23px;line-height:1.25}
  .tag{color:var(--muted);margin-top:6px;font-size:15px}
  .person{margin-top:10px;font-size:14px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:20px}
  .b{display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 10px;border-radius:14px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:700;font-size:14.5px;background:transparent;cursor:pointer;font-family:inherit}
  .b.p{background:var(--c);border-color:var(--c);color:#fff}
  .b span{font-size:18px}
  .full{grid-column:1/-1}
  .sec{text-align:left;margin-top:20px;border-top:1px solid var(--line);padding-top:16px}
  .sec h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
  .chips span{border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:13.5px}
  .row{font-size:14.5px;line-height:1.5}
  .social{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px}
  .social a{color:var(--c);font-weight:700;font-size:14px;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:6px 12px}
  .foot{text-align:center;margin-top:22px;font-size:13px;color:var(--muted)}
  .foot a{color:var(--c);font-weight:700;text-decoration:none}
  .rep{display:block;margin-top:8px;font-size:11.5px;color:var(--muted)}
</style>
</head>
<body>
<div class="hero"></div>
<main class="wrap">
  <div class="card">
    <div class="logo">${d.logo ? `<img src="${esc(d.logo)}" alt="${esc(d.name)} logo">` : esc((d.name || '?').trim().charAt(0).toUpperCase())}</div>
    <h1>${esc(d.name)}</h1>
    ${d.tagline ? `<p class="tag">${esc(d.tagline)}</p>` : ''}
    ${d.person ? `<p class="person"><b>${esc(d.person)}</b>${d.role ? ' · ' + esc(d.role) : ''}</p>` : ''}
    <div class="grid">
      ${btn(d.phone ? 'tel:' + d.phone : '', 'Call', '📞', true)}
      ${btn(wa ? 'https://wa.me/' + waNum(wa) + '?text=' + encodeURIComponent('Hi ' + d.name + ', I saw your card.') : '', 'WhatsApp', '💬', !d.phone, 'target="_blank" rel="noopener"')}
      ${btn(d.maps || (d.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.address) : ''), 'Directions', '📍', false, 'target="_blank" rel="noopener nofollow"')}
      ${btn(`/api/card-page?slug=${slug}&format=vcf`, 'Save contact', '👤', false)}
      ${d.email ? btn('mailto:' + d.email, 'Email', '✉️', false) : ''}
      ${d.upi ? btn('upi://pay?pa=' + encodeURIComponent(d.upi) + '&pn=' + encodeURIComponent(d.name) + '&cu=INR', 'Pay (UPI)', '💳', false) : ''}
      <a class="b full" href="https://wa.me/?text=${shareTxt}" target="_blank" rel="noopener"><span>📤</span>Share this card</a>
    </div>
    ${services.length ? `<div class="sec"><h2>Services</h2><div class="chips">${services.map((s) => `<span>${esc(s)}</span>`).join('')}</div></div>` : ''}
    ${d.hours ? `<div class="sec"><h2>Timings</h2><p class="row">${esc(d.hours)}</p></div>` : ''}
    ${d.address ? `<div class="sec"><h2>Address</h2><p class="row">${esc(d.address)}</p></div>` : ''}
    ${social ? `<div class="social">${social}</div>` : ''}
  </div>
  <p class="foot">Free digital visiting card by <a href="${SITE}/tools/digital-visiting-card">Inovix</a> · <a href="${SITE}/tools/digital-visiting-card">Make your own free →</a>
  <a class="rep" href="https://wa.me/918307967782?text=${encodeURIComponent('Report card: ' + url)}" target="_blank" rel="noopener">Report this card</a></p>
</main>
</body>
</html>`;
}

function notFound() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Card not found | Inovix</title><meta name="robots" content="noindex"></head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:60px 16px;background:#0b1120;color:#f1f5f9"><h1>Card not found</h1><p style="margin:12px 0 24px;color:#94a3b8">This visiting card link does not exist or was removed.</p><a style="color:#38bdf8" href="${SITE}/tools/digital-visiting-card">Make your own free digital visiting card →</a></body></html>`;
}

export default async function handler(req, res) {
  const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  const slug = String(q.slug || '').toLowerCase();
  if (notConfigured) { res.statusCode = 503; res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.end(notFound()); }
  try {
    const c = isValidSlug(slug) ? await getCard(slug) : null;
    if (!c) { res.statusCode = 404; res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.end(notFound()); }
    if (q.format === 'vcf') {
      res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${slug}.vcf"`);
      return res.end(vcf(slug, c.data));
    }
    await updateCard(slug, { views: (c.views || 0) + 1 }).catch(() => {});
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    return res.end(page(slug, c.data));
  } catch (e) {
    res.statusCode = 500; res.setHeader('Content-Type', 'text/plain'); return res.end('Something went wrong.');
  }
}
