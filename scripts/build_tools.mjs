// Generates one SEO page per free tool at /tools/<slug>/index.html.
// The working tool markup and JS are taken from tools/index.html (the source of truth),
// so fixes there flow into every page on the next run. Safe to re-run.
//
//   node scripts/build_tools.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOOLS } from './tools_content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.inovix.co.in';
const TODAY = new Date().toISOString().slice(0, 10);
const WA = '918307967782';

const indexPath = path.join(ROOT, 'tools', 'index.html');
let src = fs.readFileSync(indexPath, 'utf8');

const must = (m, what) => { if (!m) throw new Error(`could not find ${what} in tools/index.html`); return m; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// ---------- extract shared pieces from tools/index.html ----------
const baseStyle = must(src.match(/<style>([\s\S]*?)<\/style>/), 'style')[1];
const header = must(src.match(/<!-- Navigation -->[\s\S]*?<nav class="mobile-menu"[\s\S]*?<\/nav>/), 'header')[0];
const footer = must(src.match(/<!-- Footer -->[\s\S]*?<\/footer>/), 'footer')[0];

const panels = {};
for (const m of src.matchAll(/<!-- PANEL \d+:[^>]*-->\s*(<div class="tool-panel[^"]*" id="panel-(\w+)">[\s\S]*?)(?=\s*<!-- PANEL \d+|\s*<\/div>\s*<!-- Category Filters -->)/g)) {
  panels[m[2]] = m[1].replace(/class="tool-panel[^"]*"/, 'class="tool-panel active"');
}

const script = must(src.match(/<script>([\s\S]*?)<\/script>\s*<script src="\/scripts\/motion\.js"/), 'inline script')[1];
const navJs = script.slice(0, must(script.indexOf('// Category filtering') + 1, 'nav js') - 1);
const ORDER = ['wa', 'compressor', 'qr', 'gsm', 'gst', 'crypto', 'json', 'base64', 'contrast', 'utm', 'markdown'];
const jsParts = {};
const sectionRe = /\n\s*\/\/ (\d+)\. [A-Z][^\n]*/g;
const marks = [...script.matchAll(sectionRe)];
marks.forEach((m, i) => {
  const end = i + 1 < marks.length ? marks[i + 1].index : script.length;
  jsParts[ORDER[Number(m[1]) - 1]] = script.slice(m.index, end);
});
for (const k of ORDER) { must(panels[k], `panel ${k}`); must(jsParts[k], `js ${k}`); }

// ---------- per-tool upgrades (only on the dedicated pages) ----------

// Image compressor: target size in KB, max width, JPEG/WebP, white fill for transparent PNGs.
panels.compressor = `<div class="tool-panel active" id="panel-compressor">
        <div class="dropzone-box" onclick="document.getElementById('compFile').click()">
          <input type="file" id="compFile" accept="image/*" style="display: none;" />
          <div style="font-size: 32px; margin-bottom: 8px;">📁</div>
          <div style="font-size: 16px; font-weight: 700; color: #fff;" id="compFileName">Click to select an image (JPG, PNG, WebP)</div>
          <div style="font-size: 13px; color: var(--muted); margin-top: 4px;">Runs 100% in your browser. Your photo is never uploaded.</div>
        </div>
        <div class="tool-inputs-grid">
          <div class="tool-field">
            <label class="tool-label" for="compTarget">Target size in KB (optional)</label>
            <input type="number" id="compTarget" class="tool-input" placeholder="e.g. 50" min="5" />
          </div>
          <div class="tool-field">
            <label class="tool-label" for="compMaxW">Max width in px (optional)</label>
            <input type="number" id="compMaxW" class="tool-input" placeholder="e.g. 1200" min="50" />
          </div>
          <div class="tool-field">
            <label class="tool-label" for="compFormat">Output format</label>
            <select id="compFormat" class="tool-select">
              <option value="image/jpeg" selected>JPEG (works everywhere)</option>
              <option value="image/webp">WebP (smaller, for websites)</option>
            </select>
          </div>
        </div>
        <div class="tool-inputs-grid" style="grid-template-columns: 1fr 1fr;">
          <div class="tool-field">
            <label class="tool-label" for="compQuality">Quality: <span id="compQualityVal" style="color: #38bdf8;">80%</span> <span style="color: var(--muted); font-weight: 500;">(ignored when a target size is set)</span></label>
            <input type="range" id="compQuality" min="10" max="95" value="80" style="accent-color: #38bdf8; cursor: pointer; height: 38px;" />
          </div>
          <div class="tool-field" style="display: flex; justify-content: flex-end; align-items: flex-end;">
            <button id="downloadCompBtn" class="pill" style="background: #34d399; color: #050505; width: 100%; display: none;">Download Compressed Image ⬇</button>
          </div>
        </div>
        <div id="compNote" style="font-size: 13.5px; color: #f59e0b; margin-bottom: 12px;"></div>
        <div class="stats-row" id="compStats" style="display: none;">
          <div class="stat-chip"><div class="stat-chip-label">Original</div><div class="stat-chip-val" id="origSize">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label">Compressed</div><div class="stat-chip-val highlight" id="compSize">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label">Saved</div><div class="stat-chip-val" style="color: #34d399;" id="savedPercent">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label">Dimensions</div><div class="stat-chip-val" style="font-size: 16px;" id="compDims">-</div></div>
        </div>
        <img id="compPreview" alt="Compressed preview" style="display: none; max-width: 100%; max-height: 360px; margin-top: 16px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);" />
      </div>`;
jsParts.compressor = `
    // IMAGE COMPRESSOR (target KB, resize, JPEG/WebP)
    const $ = id => document.getElementById(id);
    const compFile = $('compFile'), compQuality = $('compQuality'), compTarget = $('compTarget'), compMaxW = $('compMaxW'), compFormat = $('compFormat');
    let srcFile = null, srcImg = null, outUrl = null, timer = null, runId = 0;
    const kb = b => (b / 1024).toFixed(1) + ' KB';

    function encode(w, h, type, q) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(srcImg, 0, 0, w, h);
      return new Promise(r => c.toBlob(r, type, q));
    }

    async function run() {
      if (!srcImg) return;
      const token = ++runId;
      $('compNote').innerText = 'Compressing…';
      const type = compFormat.value;
      let w = srcImg.naturalWidth, h = srcImg.naturalHeight;
      const maxW = parseInt(compMaxW.value, 10);
      if (maxW > 0 && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
      const target = parseFloat(compTarget.value) * 1024;
      let blob = null, note = '';
      if (target > 0) {
        let scale = 1, smallest = null;
        for (let pass = 0; pass < 6 && !blob; pass++) {
          const sw = Math.max(16, Math.round(w * scale)), sh = Math.max(16, Math.round(h * scale));
          // Lowest quality first: if even that is too big, shrink the dimensions and retry.
          const low = Object.assign(await encode(sw, sh, type, 0.1), { w: sw, h: sh });
          if (!smallest || low.size < smallest.size) smallest = low;
          if (low.size > target) {
            if (sw <= 16) break;
            scale *= Math.min(0.9, Math.sqrt(target / low.size) * 0.95);
            continue;
          }
          blob = low;
          let lo = 0.1, hi = 0.95;
          for (let i = 0; i < 6; i++) {
            const mid = (lo + hi) / 2;
            const b = await encode(sw, sh, type, mid);
            if (b.size <= target) { blob = Object.assign(b, { w: sw, h: sh }); lo = mid; } else { hi = mid; }
          }
        }
        if (!blob) { blob = smallest; note = 'Could not reach ' + compTarget.value + ' KB. This is the smallest version possible.'; }
        else if (blob.w !== w) { note = 'Dimensions were reduced to ' + blob.w + ' × ' + blob.h + ' px to reach the target size.'; }
      } else {
        blob = Object.assign(await encode(w, h, type, parseFloat(compQuality.value) / 100), { w, h });
      }
      if (token !== runId) return; // a newer run started while this one was encoding
      if (outUrl) URL.revokeObjectURL(outUrl);
      outUrl = URL.createObjectURL(blob);
      $('origSize').innerText = kb(srcFile.size);
      $('compSize').innerText = kb(blob.size);
      $('savedPercent').innerText = Math.max(0, Math.round((1 - blob.size / srcFile.size) * 100)) + '%';
      $('compDims').innerText = blob.w + ' × ' + blob.h;
      $('compNote').innerText = note;
      $('compStats').style.display = 'grid';
      $('downloadCompBtn').style.display = 'inline-flex';
      $('compPreview').src = outUrl;
      $('compPreview').style.display = 'block';
    }
    const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 250); };

    compFile.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      srcFile = file;
      $('compFileName').innerText = file.name;
      const img = new Image();
      img.onload = () => { srcImg = img; run(); };
      img.onerror = () => { $('compNote').innerText = 'This file could not be read as an image.'; };
      img.src = URL.createObjectURL(file);
    });
    compQuality.addEventListener('input', () => { $('compQualityVal').innerText = compQuality.value + '%'; schedule(); });
    [compTarget, compMaxW].forEach(el => el.addEventListener('input', schedule));
    compFormat.addEventListener('change', schedule);
    $('downloadCompBtn').addEventListener('click', () => {
      if (!outUrl) return;
      const ext = compFormat.value === 'image/webp' ? 'webp' : 'jpg';
      const a = document.createElement('a');
      a.href = outUrl;
      a.download = (srcFile.name.replace(/\\.[^.]+$/, '') || 'image') + '-compressed.' + ext;
      a.click();
    });
`;

// GST: current slabs, IGST option, paise precision.
panels.gst = `<div class="tool-panel active" id="panel-gst">
        <div class="tool-inputs-grid">
          <div class="tool-field">
            <label class="tool-label" for="gstAmount">Amount (₹)</label>
            <input type="number" id="gstAmount" class="tool-input" placeholder="e.g. 10000" value="10000" min="0" />
          </div>
          <div class="tool-field">
            <label class="tool-label" for="gstRate">GST rate</label>
            <select id="gstRate" class="tool-select">
              <option value="0">0%</option>
              <option value="0.25">0.25%</option>
              <option value="3">3%</option>
              <option value="5">5%</option>
              <option value="12">12% (older slab)</option>
              <option value="18" selected>18%</option>
              <option value="28">28% (older slab)</option>
              <option value="40">40%</option>
            </select>
          </div>
          <div class="tool-field">
            <label class="tool-label" for="gstMode">Mode</label>
            <select id="gstMode" class="tool-select">
              <option value="add">Add GST (price is before tax)</option>
              <option value="remove">Remove GST (price includes tax)</option>
            </select>
          </div>
        </div>
        <div class="tool-inputs-grid" style="grid-template-columns: 1fr;">
          <div class="tool-field">
            <label class="tool-label" for="gstSupply">Supply type</label>
            <select id="gstSupply" class="tool-select">
              <option value="intra">Within the same state (CGST + SGST)</option>
              <option value="inter">To another state (IGST)</option>
            </select>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-chip"><div class="stat-chip-label">Taxable value</div><div class="stat-chip-val" id="gstBase">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label" id="gstSplitLabel">CGST + SGST</div><div class="stat-chip-val" style="color: #f59e0b;" id="gstSplit">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label">Total GST</div><div class="stat-chip-val" style="color: #38bdf8;" id="gstTotalTax">-</div></div>
          <div class="stat-chip"><div class="stat-chip-label">Total amount</div><div class="stat-chip-val highlight" id="gstFinal">-</div></div>
        </div>
      </div>`;
jsParts.gst = `
    // GST CALCULATOR
    const gstEls = ['gstAmount', 'gstRate', 'gstMode', 'gstSupply'].map(id => document.getElementById(id));
    const inr = n => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    function calculateGst() {
      const amt = parseFloat(gstEls[0].value) || 0;
      const rate = parseFloat(gstEls[1].value) || 0;
      const add = gstEls[2].value === 'add';
      const base = add ? amt : (amt * 100) / (100 + rate);
      const tax = add ? (amt * rate) / 100 : amt - base;
      const inter = gstEls[3].value === 'inter';
      document.getElementById('gstBase').innerText = inr(base);
      document.getElementById('gstSplitLabel').innerText = inter ? 'IGST (' + rate + '%)' : 'CGST + SGST (' + rate / 2 + '% + ' + rate / 2 + '%)';
      document.getElementById('gstSplit').innerText = inter ? inr(tax) : inr(tax / 2) + ' + ' + inr(tax / 2);
      document.getElementById('gstTotalTax').innerText = inr(tax);
      document.getElementById('gstFinal').innerText = inr(base + tax);
    }
    gstEls.forEach(el => { el.addEventListener('input', calculateGst); el.addEventListener('change', calculateGst); });
    calculateGst();
`;

// QR: download the actual PNG at print size instead of opening a new tab.
jsParts.qr = jsParts.qr.replace(/downloadQrBtn\.addEventListener\('click', \(\) => \{[\s\S]*?\n    \}\);/, `downloadQrBtn.addEventListener('click', async () => {
      const big = qrImgPreview.src.replace(/size=\d+x\d+/, 'size=1000x1000');
      try {
        const res = await fetch(big);
        const url = URL.createObjectURL(await res.blob());
        const a = document.createElement('a');
        a.href = url; a.download = 'qr-code.png'; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch (e) { window.open(big, '_blank', 'noopener'); }
    });
    updateQr();`);
panels.qr = panels.qr.replace('Download High-Res QR PNG ⬇', 'Download QR PNG (1000px) ⬇');

// Markdown: non-greedy bold/italic so two bold words on one line both convert.
jsParts.markdown = jsParts.markdown
  .replace(".replace(/\\*\\*(.*)\\*\\*/gim, '<strong>$1</strong>')", ".replace(/\\*\\*(.+?)\\*\\*/gim, '<strong>$1</strong>')")
  .replace(".replace(/\\*(.*)\\*/gim, '<em>$1</em>')", ".replace(/\\*(.+?)\\*/gim, '<em>$1</em>')");

// ---------- page template ----------
const PAGE_CSS = `
    .tool-hero { max-width: 1240px; margin: 0 auto; padding: 150px 24px 28px; }
    .crumbs { font-size: 13px; color: var(--muted); margin-bottom: 18px; }
    .crumbs a { color: var(--muted); text-decoration: none; }
    .crumbs a:hover { color: #fff; }
    .tool-hero h1 { font-size: clamp(30px, 4.4vw, 50px); line-height: 1.08; font-weight: 800; color: #fff; letter-spacing: -0.02em; margin-bottom: 16px; max-width: 900px; }
    .tool-hero p { font-size: 17px; line-height: 1.6; color: var(--muted); max-width: 820px; }
    .tool-hero p strong { color: #fff; }
    .seo-copy { max-width: 820px; margin: 56px auto 0; color: #d4d4d4; font-size: 16px; line-height: 1.75; }
    .seo-copy h2 { font-size: 26px; font-weight: 800; color: #fff; margin: 40px 0 14px; letter-spacing: -0.01em; }
    .seo-copy p { margin-bottom: 14px; }
    .seo-copy ul, .seo-copy ol { margin: 0 0 16px 22px; }
    .seo-copy li { margin-bottom: 8px; }
    .seo-copy a { color: #38bdf8; }
    .seo-copy strong { color: #fff; }
    .seo-copy code { font-family: 'JetBrains Mono', monospace; font-size: 13.5px; background: rgba(255,255,255,0.06); padding: 2px 6px; border-radius: 6px; word-break: break-all; }
    .seo-copy table { width: 100%; border-collapse: collapse; margin: 8px 0 18px; font-size: 14.5px; }
    .seo-copy th, .seo-copy td { text-align: left; padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .seo-copy th { color: #fff; background: rgba(255,255,255,0.04); }
    .faq-item { border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 4px 18px; margin-bottom: 10px; background: rgba(255,255,255,0.02); }
    .faq-item summary { cursor: pointer; font-weight: 700; color: #fff; padding: 14px 0; list-style: none; }
    .faq-item summary::-webkit-details-marker { display: none; }
    .faq-item summary::after { content: '+'; float: right; color: #38bdf8; }
    .faq-item[open] summary::after { content: '−'; }
    .faq-item p { color: var(--muted); }
    .related-tools { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-top: 16px; }
    .related-tools a { display: block; padding: 14px 16px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); color: #fff; text-decoration: none; font-weight: 600; font-size: 14.5px; transition: border-color .2s, transform .2s; }
    .related-tools a:hover { border-color: rgba(56,189,248,0.5); transform: translateY(-2px); }
    .tool-cta { margin: 48px auto 0; max-width: 820px; padding: 26px; border-radius: 20px; border: 1px solid rgba(56,189,248,0.25); background: rgba(56,189,248,0.06); display: flex; gap: 18px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
    .tool-cta h3 { color: #fff; font-size: 19px; font-weight: 800; margin-bottom: 4px; }
    .tool-cta p { color: var(--muted); font-size: 14.5px; }
    @media (max-width: 720px) { .tool-hero { padding-top: 120px; } }
`;

function pageHtml(t) {
  const url = `${SITE}/tools/${t.slug}`;
  const others = TOOLS.filter(o => o.slug !== t.slug);
  const isQr = t.key === 'qr';
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: t.name,
      url,
      description: t.desc,
      applicationCategory: t.appCategory,
      operatingSystem: 'Any (runs in the browser)',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@type': 'Organization', name: 'Inovix Technologies', url: SITE },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faqs.map(f => ({ '@type': 'Question', name: strip(f.q), acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Free Tools', item: `${SITE}/tools` },
        { '@type': 'ListItem', position: 3, name: t.name, item: url },
      ],
    },
  ];
  const waText = encodeURIComponent(`Hi, I used your free ${t.name} and want to discuss a website/software project`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(t.title)} | Inovix</title>
  <meta name="description" content="${esc(t.desc)}" />
  <link rel="icon" type="image/png" href="/ino.png" />
  <link rel="canonical" href="${url}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Inovix Technologies" />
  <meta property="og:title" content="${esc(t.title)}" />
  <meta property="og:description" content="${esc(t.desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/ino.png" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${esc(t.title)}" />
  <meta name="twitter:description" content="${esc(t.desc)}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
${schema.map(s => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}

  <style>${baseStyle}${PAGE_CSS}  </style>
</head>
<body>

  ${header}

  <section class="tool-hero">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/tools">Free Tools</a> / <span>${esc(t.name)}</span></nav>
    <h1>${esc(t.h1)}</h1>
    <p>${t.intro}</p>
  </section>

  <div class="container">
    <div class="live-tool-wrap" id="liveWorkspace">
      <div class="studio-header">
        <div>
          <div class="tool-heading">${t.emoji} ${esc(t.name)}</div>
          <div class="tool-subheading">Free • No signup • Works on mobile</div>
        </div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 11.5px; color: #34d399; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.25); padding: 5px 12px; border-radius: 999px;">
          ● ${isQr ? 'QR image by api.qrserver.com' : 'Runs in your browser'}
        </div>
      </div>

      ${panels[t.key]}
    </div>

    <article class="seo-copy">
      <h2>How to use the ${esc(t.name)}</h2>
      <ol>
${t.steps.map(s => `        <li>${s}</li>`).join('\n')}
      </ol>
${t.body}
      <h2>Frequently asked questions</h2>
${t.faqs.map(f => `      <details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}

      <h2>More free tools</h2>
      <div class="related-tools">
${others.map(o => `        <a href="/tools/${o.slug}">${o.emoji} ${esc(o.name)}</a>`).join('\n')}
        <a href="/tools">🧰 All free tools</a>
      </div>
    </article>

    <div class="tool-cta">
      <div>
        <h3>Need a website, app or custom software?</h3>
        <p>Inovix builds fast websites, CRMs, billing software and WhatsApp automation for businesses in Panipat, Haryana and across India.</p>
      </div>
      <a href="https://wa.me/${WA}?text=${waText}" target="_blank" rel="noopener noreferrer" class="pill" style="padding: 12px 24px;">Chat on WhatsApp ↗</a>
    </div>
  </div>

  ${footer}

  <script>${navJs}
${jsParts[t.key]}
  </script>
  <script src="/scripts/motion.js" defer></script>
</body>
</html>
`;
}

// ---------- validate internal blog links ----------
for (const t of TOOLS) {
  for (const m of (t.body + t.intro).matchAll(/href="\/blog\/([^"#?]+)"/g)) {
    if (!fs.existsSync(path.join(ROOT, 'blog', m[1], 'index.html'))) throw new Error(`${t.slug}: missing blog post /blog/${m[1]}`);
  }
}

// ---------- write tool pages ----------
for (const t of TOOLS) {
  const dir = path.join(ROOT, 'tools', t.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pageHtml(t));
}
console.log(`wrote ${TOOLS.length} tool pages`);

// ---------- update /tools hub: crawlable links, honest counts ----------
const byKey = Object.fromEntries(TOOLS.map(t => [t.key, t]));
// Grid cards: launch button -> link to the dedicated page.
src = src.replace(/<button onclick="selectTool\('(\w+)'\)" class="tool-cta-btn">([\s\S]*?)<\/button>/g, (m, key, inner) => {
  const t = byKey[key];
  return t ? `<a href="/tools/${t.slug}" class="tool-cta-btn">${inner}</a>` : m;
});
// Remove cards for tools that do not exist on the site (they only opened other tools).
for (const name of ['AI Background Remover', 'PDF &amp; Document Toolkit', 'Google &amp; Social Meta Preview', 'SVG Path Optimizer']) {
  const re = new RegExp(`\\s*<!-- \\d+: [^>]*-->\\s*<div class="tool-item"[^>]*>\\s*<div>\\s*<span class="tool-badge"[^>]*>[^<]*</span>\\s*<h2 class="tool-name">${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h2>[\\s\\S]*?</a>\\s*</div>`);
  src = src.replace(re, '');
}
// Studio: link to the full page of the selected tool.
if (!src.includes('id="studioPageLink"')) {
  src = src.replace(
    /(<div class="tool-subheading" id="studioSubtitle">[^<]*<\/div>)/,
    `$1\n          <a id="studioPageLink" href="/tools/whatsapp-link-generator" style="display: inline-block; margin-top: 6px; font-size: 13px; color: #38bdf8; text-decoration: none;">Open this tool on its own page ↗</a>`
  );
  src = src.replace(
    "      if (toolTitles[toolKey]) {",
    `      const toolPages = ${JSON.stringify(Object.fromEntries(TOOLS.map(t => [t.key, '/tools/' + t.slug])))};
      if (toolPages[toolKey]) document.getElementById('studioPageLink').href = toolPages[toolKey];

      if (toolTitles[toolKey]) {`
  );
}
// Static list of every tool page for crawlers and visitors.
if (!src.includes('id="toolPageIndex"')) {
  src = src.replace(
    /(\s*<!-- Custom Tool Banner -->)/,
    `\n\n    <!-- Tool page index -->\n    <div id="toolPageIndex" style="margin: 40px 0 8px;">\n      <h2 style="font-size: 22px; font-weight: 800; color: #fff; margin-bottom: 14px;">All free tools</h2>\n      <div style="display: flex; flex-wrap: wrap; gap: 10px;">\n${TOOLS.map(t => `        <a href="/tools/${t.slug}" class="tool-tab-btn" style="text-decoration: none;">${t.emoji} ${esc(t.name)}</a>`).join('\n')}\n        <a href="/tools/website-audit" class="tool-tab-btn" style="text-decoration: none;">🔍 Free Website Audit</a>\n        <a href="/tools/gst-invoice-generator" class="tool-tab-btn" style="text-decoration: none;">🧾 GST Invoice &amp; Quotation Maker</a>\n        <a href="/tools/website-cost-calculator" class="tool-tab-btn" style="text-decoration: none;">💰 Website &amp; App Cost Calculator</a>\n        <a href="/tools/rent-receipt-generator" class="tool-tab-btn" style="text-decoration: none;">🏠 Rent Receipt Generator</a>\n        <a href="/tools/salary-slip-generator" class="tool-tab-btn" style="text-decoration: none;">💼 Salary Slip Generator</a>\n        <a href="/tools/digital-visiting-card" class="tool-tab-btn" style="text-decoration: none;">📇 Digital Visiting Card Maker</a>\n      </div>\n    </div>$1`
  );
}
src = src
  .replace(/<title>[^<]*<\/title>/, '<title>Free Online Tools – Image Compressor, UPI QR, GST, GSM Calculator | Inovix</title>')
  .replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="Free in-browser tools for Indian businesses and creators: image compressor to KB, UPI QR code generator, GST calculator, fabric GSM calculator, WhatsApp link generator, JSON formatter and more. No signup." />')
  .replace(/<h1 class="page-title">[^<]*<\/h1>/, '<h1 class="page-title">Free Online Tools for Business &amp; Creators</h1>')
  .replace('All Tools (16)', 'All Tools')
  .replace('<!-- 16 Free Tools Grid -->', '<!-- Free Tools Grid -->');
fs.writeFileSync(indexPath, src);
console.log('updated tools/index.html');

// ---------- sitemap ----------
const smPath = path.join(ROOT, 'public', 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const toAdd = TOOLS.filter(t => !sm.includes(`<loc>${SITE}/tools/${t.slug}</loc>`));
if (toAdd.length) {
  const block = toAdd.map(t => `  <url>\n    <loc>${SITE}/tools/${t.slug}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>0.8</priority>\n  </url>\n`).join('');
  sm = sm.replace(/(  <url>\s*<loc>https:\/\/www\.inovix\.co\.in\/tools<\/loc>[\s\S]*?<\/url>\n)/, `$1${block}`);
  if (!toAdd.every(t => sm.includes(`/tools/${t.slug}<`))) throw new Error('sitemap insert failed');
  fs.writeFileSync(smPath, sm);
}
console.log(`sitemap: added ${toAdd.length} tool URLs`);

// Add the floating WhatsApp button to every page (incl. the ones just written).
await (await import('./wa_float.mjs')).injectAll();
