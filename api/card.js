// /api/card
//   GET  ?slug=x                       -> { slug, data }            (public card data)
//   POST { data, slug? }               -> { slug, token }           (create; token = secret edit key, shown once)
//   PUT  { slug, token, data }         -> { ok: true }              (update with the edit key)
import { notConfigured, getCard, insertCard, updateCard, hashToken, newToken, slugify, isValidSlug, cleanData, readJson } from './_cards.js';

const hits = globalThis.__cardHits || (globalThis.__cardHits = new Map());
function tooMany(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  list.push(now); hits.set(ip, list);
  return list.length > 8;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (code, obj) => res.status(code).json(obj);
  if (notConfigured) return send(503, { error: 'The card maker is being set up. Please try again in a little while.' });
  try {
    if (req.method === 'GET') {
      const slug = String((req.query && req.query.slug) || '').toLowerCase();
      if (!isValidSlug(slug)) return send(400, { error: 'Invalid card link.' });
      const c = await getCard(slug);
      return c ? send(200, { slug, data: c.data }) : send(404, { error: 'Card not found.' });
    }

    const body = await readJson(req);
    if (body.company_website) return send(200, { ok: true }); // honeypot field filled by bots

    if (req.method === 'POST') {
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
      if (tooMany(ip)) return send(429, { error: 'Too many cards from this connection. Please try again in an hour.' });
      const data = cleanData(body.data);
      if (data.name.length < 2) return send(400, { error: 'Please enter your business name.' });
      if (!data.phone && !data.whatsapp) return send(400, { error: 'Please enter a phone or WhatsApp number.' });
      let base = slugify(body.slug) || slugify(data.name) || 'card';
      if (base.length < 3) base = (base + '-card').slice(0, 40);
      const token = newToken();
      for (let i = 0; i < 25; i++) {
        const slug = i === 0 ? base : `${base.slice(0, 36)}-${i + 1}`;
        if (!isValidSlug(slug)) continue;
        const r = await insertCard({ slug, data, edit_hash: hashToken(token) });
        if (r === 'ok') return send(200, { slug, token });
      }
      return send(409, { error: 'Could not find a free link name. Please try a different name.' });
    }

    if (req.method === 'PUT') {
      const slug = String(body.slug || '').toLowerCase();
      if (!isValidSlug(slug) || !body.token) return send(400, { error: 'Missing card or edit key.' });
      const c = await getCard(slug);
      if (!c) return send(404, { error: 'Card not found.' });
      if (c.edit_hash !== hashToken(body.token)) return send(403, { error: 'This edit link is not valid for this card.' });
      const data = cleanData(body.data);
      if (data.name.length < 2) return send(400, { error: 'Please enter your business name.' });
      if (!data.phone && !data.whatsapp) return send(400, { error: 'Please enter a phone or WhatsApp number.' });
      await updateCard(slug, { data, updated_at: new Date().toISOString() });
      return send(200, { ok: true });
    }

    return send(405, { error: 'Method not allowed.' });
  } catch (e) {
    return send(500, { error: 'Something went wrong. Please try again.' });
  }
}
