// Vercel serverless function: GET /api/audit?url=https://example.com
// Fetches a public web page and runs basic SEO, mobile and lead-capture checks.
// Used by /tools/website-audit. No data is stored.
import dns from 'node:dns/promises';
import net from 'node:net';

const UA = 'Mozilla/5.0 (compatible; InovixSiteAudit/1.0; +https://www.inovix.co.in/tools/website-audit)';
const MAX_BYTES = 3 * 1024 * 1024;

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80') || v.startsWith('::ffff:');
}

async function assertPublic(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http and https links can be checked.');
  if (u.username || u.password) throw new Error('Links with a username or password are not allowed.');
  if (u.port && !['80', '443'].includes(u.port)) throw new Error('Only standard web ports are allowed.');
  const host = u.hostname;
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('That address is not public.');
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error('That address is not public.');
}

async function fetchLimited(url, timeoutMs = 9000) {
  let current = new URL(url);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(current);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const started = Date.now();
    let res;
    try {
      res = await fetch(current, { redirect: 'manual', signal: ctrl.signal, headers: { 'user-agent': UA, accept: 'text/html,*/*' } });
    } finally { clearTimeout(t); }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      current = new URL(res.headers.get('location'), current);
      continue;
    }
    const reader = res.body?.getReader();
    const chunks = []; let size = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > MAX_BYTES) { await reader.cancel(); break; }
        chunks.push(value);
      }
    }
    const body = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
    return { res, body, size, ms: Date.now() - started, finalUrl: current.toString(), hops: hop };
  }
  throw new Error('Too many redirects.');
}

async function exists(url) {
  try {
    const { res, body } = await fetchLimited(url, 5000);
    return res.status === 200 && body.length > 0 && !/<html/i.test(body.slice(0, 500));
  } catch { return false; }
}

const pick = (html, re) => { const m = html.match(re); return m ? m[1].trim() : ''; };
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const metaContent = (html, attr, name) => {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const t of tags) {
    if (new RegExp(`${attr}\\s*=\\s*["']${name}["']`, 'i').test(t)) {
      const c = t.match(/content\s*=\s*["']([^"']*)["']/i);
      return c ? decode(c[1]).trim() : '';
    }
  }
  return '';
};

export function analyse(html, ctx) {
  const checks = [];
  const add = (group, id, status, title, detail, fix, weight = 1) => checks.push({ group, id, status, title, detail, fix, weight });

  const title = decode(pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i)).replace(/\s+/g, ' ');
  const desc = metaContent(html, 'name', 'description');
  const viewport = metaContent(html, 'name', 'viewport');
  const robots = metaContent(html, 'name', 'robots');
  const h1s = (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).map((h) => decode(h.replace(/<[^>]+>/g, '')).trim()).filter(Boolean);
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((i) => !/\balt\s*=\s*["'][^"']+["']/i.test(i)).length;
  const canonical = pick(html, /<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*href\s*=\s*["']([^"']+)["']/i) || pick(html, /<link\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["']canonical["']/i);
  const ogTitle = metaContent(html, 'property', 'og:title');
  const ogImage = metaContent(html, 'property', 'og:image');
  const ldjson = /<script[^>]*type\s*=\s*["']application\/ld\+json["']/i.test(html);
  const lang = /<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html);
  const favicon = /<link\b[^>]*rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(html);
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const words = text.trim() ? text.trim().split(' ').length : 0;
  const wa = /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i.test(html);
  const tel = /href\s*=\s*["']tel:/i.test(html);
  const form = /<form\b/i.test(html);
  const maps = /google\.[a-z.]+\/maps|maps\.google|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(html);
  const email = /href\s*=\s*["']mailto:/i.test(html);
  const socials = ['instagram.com', 'facebook.com', 'youtube.com', 'linkedin.com'].filter((s) => html.includes(s)).length;

  // Basics
  add('Basics', 'https', ctx.https ? 'pass' : 'fail', 'Secure https link', ctx.https ? 'Your site opens on https.' : 'Your site does not open on https.', 'Install a free SSL certificate. Browsers show "Not secure" without it and visitors leave.', 3);
  add('Basics', 'status', ctx.status === 200 ? 'pass' : 'fail', 'Page loads correctly', `Server replied with status ${ctx.status}.`, 'The page should return status 200. Check hosting or broken redirects.', 3);
  const sec = ctx.ms / 1000;
  add('Basics', 'speed', sec <= 1.5 ? 'pass' : sec <= 3.5 ? 'warn' : 'fail', 'Server response time', `The page took ${sec.toFixed(1)} s to download from our server.`, 'Slow hosting or heavy pages lose visitors. Use better hosting, caching and smaller images.', 2);
  const kb = ctx.size / 1024;
  add('Basics', 'size', kb <= 500 ? 'pass' : kb <= 1500 ? 'warn' : 'fail', 'Page HTML size', `${Math.round(kb)} KB of HTML.`, 'Very large HTML is slow on phones. Remove unused code and inline data.', 1);

  // Google (SEO)
  add('Google search', 'title', title && title.length >= 20 && title.length <= 65 ? 'pass' : title ? 'warn' : 'fail', 'Page title',
    title ? `"${title.slice(0, 90)}" (${title.length} characters)` : 'No title found.', 'Write a 30–60 character title with your main service and city, e.g. "Dental Clinic in Karnal | Dr. Sharma".', 3);
  add('Google search', 'desc', desc && desc.length >= 70 && desc.length <= 170 ? 'pass' : desc ? 'warn' : 'fail', 'Meta description',
    desc ? `${desc.length} characters.` : 'No meta description found.', 'Add a 120–160 character description that says what you offer and how to contact you. Google often shows it under your link.', 2);
  add('Google search', 'h1', h1s.length === 1 ? 'pass' : h1s.length > 1 ? 'warn' : 'fail', 'Main heading (H1)',
    h1s.length ? `${h1s.length} H1 found: "${h1s[0].slice(0, 70)}"` : 'No H1 heading found.', 'Use exactly one H1 that names your main service and city.', 2);
  add('Google search', 'robots', /noindex/i.test(robots) ? 'fail' : 'pass', 'Allowed in Google', /noindex/i.test(robots) ? 'This page tells Google NOT to index it (noindex).' : 'The page does not block Google.', 'Remove "noindex" from the robots meta tag so Google can show the page.', 3);
  add('Google search', 'canonical', canonical ? 'pass' : 'warn', 'Canonical link', canonical ? 'Present.' : 'Missing.', 'Add a canonical link so Google knows the main version of the page.', 1);
  add('Google search', 'sitemap', ctx.sitemap ? 'pass' : 'warn', 'sitemap.xml', ctx.sitemap ? 'Found /sitemap.xml.' : 'No /sitemap.xml found.', 'Add a sitemap and submit it in Google Search Console so new pages are found faster.', 1);
  add('Google search', 'robotstxt', ctx.robotsTxt ? 'pass' : 'warn', 'robots.txt', ctx.robotsTxt ? 'Found /robots.txt.' : 'No /robots.txt found.', 'Add a simple robots.txt that points to your sitemap.', 1);
  add('Google search', 'schema', ldjson ? 'pass' : 'warn', 'Business details for Google (schema)', ldjson ? 'Structured data found.' : 'No structured data found.', 'Add LocalBusiness schema with name, address, phone and hours. It helps Google understand your business.', 1);
  add('Google search', 'content', words >= 300 ? 'pass' : words >= 120 ? 'warn' : 'fail', 'Amount of text', `About ${words} words on the page.`, 'Google needs text to understand you. Add services, areas you serve, prices and FAQs (300+ words).', 2);
  add('Google search', 'alt', imgs.length === 0 || noAlt === 0 ? 'pass' : noAlt / imgs.length <= 0.3 ? 'warn' : 'fail', 'Image descriptions (alt text)',
    imgs.length ? `${noAlt} of ${imgs.length} images have no alt text.` : 'No images found.', 'Describe each image in its alt text, e.g. "blanket factory in Panipat". Helps Google Images and accessibility.', 1);

  // Mobile & sharing
  add('Mobile & sharing', 'viewport', /width\s*=\s*device-width/i.test(viewport) ? 'pass' : 'fail', 'Mobile friendly setting', viewport ? 'Viewport tag found.' : 'No mobile viewport tag.', 'Add <meta name="viewport" content="width=device-width, initial-scale=1">. Without it the site looks tiny on phones.', 3);
  add('Mobile & sharing', 'lang', lang ? 'pass' : 'warn', 'Page language', lang ? 'Language is set.' : 'Language not set.', 'Add lang="en" (or hi) to the <html> tag.', 1);
  add('Mobile & sharing', 'og', ogTitle && ogImage ? 'pass' : ogTitle || ogImage ? 'warn' : 'fail', 'WhatsApp / Facebook preview', ogTitle && ogImage ? 'Title and image set for link previews.' : 'Link preview is incomplete.', 'Add og:title and og:image so your link shows a proper preview when shared on WhatsApp.', 2);
  add('Mobile & sharing', 'favicon', favicon ? 'pass' : 'warn', 'Site icon (favicon)', favicon ? 'Found.' : 'Missing.', 'Add a small logo icon. It shows in browser tabs and some Google results.', 1);

  // Leads
  add('Getting enquiries', 'wa', wa ? 'pass' : 'warn', 'WhatsApp button', wa ? 'A WhatsApp link was found.' : 'No WhatsApp link found in the page code. (A chat button added later by a plugin or script may not be detected, so check your site on a phone.)', 'Add a "Chat on WhatsApp" button. Most Indian customers prefer WhatsApp to forms.', 3);
  add('Getting enquiries', 'tel', tel ? 'pass' : 'warn', 'Tap-to-call phone link', tel ? 'Found.' : 'No tap-to-call link.', 'Make your phone number a tel: link so mobile visitors can call in one tap.', 2);
  add('Getting enquiries', 'form', form || email ? 'pass' : 'warn', 'Enquiry form or email', form ? 'A form was found.' : email ? 'An email link was found.' : 'No form or email link.', 'Add a short enquiry form (name, phone, need) for people who do not want to call.', 1);
  add('Getting enquiries', 'maps', maps ? 'pass' : 'warn', 'Google Maps location', maps ? 'Map or Maps link found.' : 'No Google Maps link found.', 'Link or embed your Google Maps location so local customers can find you.', 1);
  add('Getting enquiries', 'social', socials >= 1 ? 'pass' : 'warn', 'Social media links', socials ? `${socials} social profile(s) linked.` : 'No social links found.', 'Link your Instagram/Facebook so visitors can see recent work.', 1);

  const total = checks.reduce((s, c) => s + c.weight * 2, 0);
  const got = checks.reduce((s, c) => s + c.weight * (c.status === 'pass' ? 2 : c.status === 'warn' ? 1 : 0), 0);
  return { score: Math.round((got / total) * 100), title, checks };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    let raw = String((req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url') || '').trim();
    if (!raw) return res.status(400).json({ error: 'Please enter a website link.' });
    if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
    let u;
    try { u = new URL(raw); } catch { return res.status(400).json({ error: 'That does not look like a valid website link.' }); }
    if (!u.hostname.includes('.')) return res.status(400).json({ error: 'That does not look like a valid website link.' });

    let page;
    try { page = await fetchLimited(u.toString()); } catch (e) {
      const msg = e.name === 'AbortError' ? 'The website took too long to respond (over 9 seconds).' : (e.message && e.message.length < 120 ? e.message : 'Could not open that website.');
      return res.status(200).json({ error: msg });
    }
    if ((page.res.status === 403 || page.res.status === 503) && /just a moment|cf-chl|challenge-platform|attention required/i.test(page.body.slice(0, 5000))) {
      return res.status(200).json({ error: 'This website has bot protection (for example Cloudflare) that blocks automated checks, so we cannot audit it here. Try Google PageSpeed Insights, or send us the link on WhatsApp and we will check it by hand.' });
    }
    const final = new URL(page.finalUrl);
    const origin = final.origin;
    const [sitemap, robotsTxt] = await Promise.all([exists(origin + '/sitemap.xml'), exists(origin + '/robots.txt')]);
    const result = analyse(page.body, { https: final.protocol === 'https:', status: page.res.status, ms: page.ms, size: page.size, sitemap, robotsTxt });
    return res.status(200).json({ url: page.finalUrl, ...result });
  } catch (e) {
    return res.status(500).json({ error: 'Something went wrong while checking. Please try again.' });
  }
}
