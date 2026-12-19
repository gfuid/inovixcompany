// Shared code for the free digital visiting card feature.
// Storage: Supabase table public.cards (slug, data jsonb, edit_hash, views, created_at, updated_at)
// accessed with the service-role key on the server only (env SUPABASE_URL, SUPABASE_SERVICE_KEY).
// Without those env vars (local dev) an in-memory store is used.
import crypto from 'node:crypto';

const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_KEY;
const mem = globalThis.__inovixCards || (globalThis.__inovixCards = new Map());
export const usingMemory = !(URL_ && KEY);
// On Vercel without keys, refuse instead of using memory (cards would silently disappear).
export const notConfigured = usingMemory && !!process.env.VERCEL;

async function sb(path, opts = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    ...opts,
    // New Supabase secret keys (sb_secret_...) are not JWTs: send them only as apikey. Legacy service_role JWTs also go in Authorization.
    headers: { apikey: KEY, ...(KEY.startsWith('sb_') ? {} : { Authorization: `Bearer ${KEY}` }), 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, body: text ? JSON.parse(text) : null };
}

export async function getCard(slug) {
  if (usingMemory) return mem.get(slug) || null;
  const r = await sb(`cards?slug=eq.${encodeURIComponent(slug)}&select=slug,data,views,edit_hash`);
  if (!r.ok) throw new Error('db read failed');
  return r.body && r.body[0] ? r.body[0] : null;
}

export async function insertCard(row) {
  if (usingMemory) { if (mem.has(row.slug)) return 'exists'; mem.set(row.slug, { ...row, views: 0 }); return 'ok'; }
  const r = await sb('cards', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
  if (r.status === 409) return 'exists';
  if (!r.ok) throw new Error('db insert failed');
  return 'ok';
}

export async function updateCard(slug, patch) {
  if (usingMemory) { const c = mem.get(slug); if (c) mem.set(slug, { ...c, ...patch }); return; }
  const r = await sb(`cards?slug=eq.${encodeURIComponent(slug)}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) });
  if (!r.ok) throw new Error('db update failed');
}

export const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
export const newToken = () => crypto.randomBytes(18).toString('base64url');

export function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40).replace(/^-|-$/g, '');
}

const RESERVED = new Set(['admin', 'api', 'inovix', 'new', 'edit', 'card', 'cards', 'www', 'support', 'help']);
export const isValidSlug = (s) => /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s) && !RESERVED.has(s);

const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const url = (v) => { const s = str(v, 300); if (!s) return ''; try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) ? u.toString() : ''; } catch { return ''; } };
const phone = (v) => { const d = String(v ?? '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, ''); return d.replace(/\D/g, '').length >= 8 ? d.slice(0, 16) : ''; };

export function cleanData(d) {
  d = d || {};
  const out = {
    name: str(d.name, 80), tagline: str(d.tagline, 120), person: str(d.person, 60), role: str(d.role, 60),
    phone: phone(d.phone), whatsapp: phone(d.whatsapp), email: str(d.email, 100).replace(/[^\w.@+-]/g, ''),
    address: str(d.address, 200), maps: url(d.maps), website: url(d.website),
    instagram: url(d.instagram), facebook: url(d.facebook), youtube: url(d.youtube),
    services: str(d.services, 600), hours: str(d.hours, 120), upi: str(d.upi, 60).replace(/[^\w.@-]/g, ''),
    color: /^#[0-9a-fA-F]{6}$/.test(d.color || '') ? d.color : '#0ea5e9',
    logo: typeof d.logo === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.logo) && d.logo.length < 120000 ? d.logo : '',
  };
  if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) out.email = '';
  return out;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 300000) break; chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
