// Floating "Chat on WhatsApp" button injected before </body> on every static page.
// Run `node scripts/wa_float.mjs` after any build script; it is idempotent.
// The blog/tools/services generators also call addWaFloat() so new pages get it too.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const WA_FLOAT = `<!-- wa-float -->
<a class="wa-float" href="https://wa.me/918307967782" target="_blank" rel="noopener noreferrer" aria-label="Chat with Inovix on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3.2 28.8l7.1-1.8c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6C28.8 8.6 23.1 3 16 3zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.2 1.1 1.1-4.1-.3-.4a10.4 10.4 0 0 1-1.6-5.5C5.2 9.8 10 5.1 16 5.1s10.7 4.7 10.7 10.5S22 26.2 16 26.2zm5.9-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg><span>WhatsApp us</span></a>
<style>.wa-float{position:fixed;right:18px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:8px;background:#25d366;color:#05230f;font:800 14px/1 Manrope,system-ui,sans-serif;padding:12px 18px 12px 14px;border-radius:999px;box-shadow:0 10px 28px rgba(0,0,0,.35);text-decoration:none;transition:transform .15s ease}.wa-float:hover{transform:translateY(-2px)}.wa-float svg{width:24px;height:24px;flex:none}@media (max-width:560px){.wa-float{right:14px;bottom:14px;padding:13px}.wa-float span{display:none}}@media print{.wa-float{display:none!important}}</style>
<script>(function(){var t=(document.title||'').split('|')[0].trim();document.querySelectorAll('.wa-float').forEach(function(a){a.href='https://wa.me/918307967782?text='+encodeURIComponent('Hi Inovix, I am on your page "'+t+'" and have a question.');});})();</script>
<!-- /wa-float -->
`;

export function addWaFloat(html) {
  if (html.includes('<!-- wa-float -->')) html = html.replace(/<!-- wa-float -->[\s\S]*?<!-- \/wa-float -->\n?/, '');
  const i = html.lastIndexOf('</body>');
  return i < 0 ? html : html.slice(0, i) + WA_FLOAT + html.slice(i);
}

export function injectAll() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const skip = new Set(['node_modules', 'dist', '.git', 'src', 'scripts']);
  let n = 0;
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (skip.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === 'index.html') {
        const s = fs.readFileSync(p, 'utf8');
        if (!s.includes('</body>')) continue;
        const out = addWaFloat(s);
        if (out !== s) { fs.writeFileSync(p, out); n++; }
      }
    }
  };
  walk(root);
  console.log('wa-float added/updated in', n, 'pages');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) injectAll();
