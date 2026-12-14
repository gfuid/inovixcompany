// Vercel serverless function: GET /api/psi?url=https://example.com
// Proxies Google PageSpeed Insights with the site's own API key (env PSI_API_KEY),
// because the keyless API is often rate-limited (HTTP 429). Returns only the summary.
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.PSI_API_KEY;
  if (!key) return res.status(200).json({ error: 'no-key' });
  const url = String((req.query && req.query.url) || '').trim();
  if (!/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(url)) return res.status(400).json({ error: 'bad-url' });
  const api = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=PERFORMANCE&category=SEO&category=ACCESSIBILITY&category=BEST_PRACTICES'
    + '&url=' + encodeURIComponent(url) + '&key=' + encodeURIComponent(key);
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 55000);
    const r = await fetch(api, { signal: ctrl.signal });
    clearTimeout(t);
    const j = await r.json();
    if (!r.ok || !j.lighthouseResult) return res.status(200).json({ error: 'busy' });
    const c = j.lighthouseResult.categories;
    const a = j.lighthouseResult.audits || {};
    const sc = (k) => (c[k] ? Math.round(c[k].score * 100) : null);
    return res.status(200).json({
      performance: sc('performance'), seo: sc('seo'), accessibility: sc('accessibility'), bestPractices: sc('best-practices'),
      lcp: a['largest-contentful-paint'] ? a['largest-contentful-paint'].displayValue : null,
    });
  } catch {
    return res.status(200).json({ error: 'busy' });
  }
}
