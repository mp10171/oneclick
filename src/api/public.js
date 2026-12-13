import { json, isAdmin } from '../../lib/shared.js';

// GET /api/businesses -> public portfolio list (only safe fields)
export async function listPublic({ env }) {
  const KV = env.REVIEW_KV, out = []; let cursor;
  do {
    const r = await KV.list({ prefix: 'biz:', cursor });
    for (const k of r.keys) {
      const b = await KV.get(k.name, 'json');
      if (!b || b.active === false || b.showInPortfolio === false) continue;
      out.push({ slug: b.slug, name: b.name, city: b.city, category: b.category, tagline: b.tagline,
        description: b.description || '', featured: !!b.featured, themeColor: b.themeColor, logoUrl: b.logoUrl });
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  out.sort((a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name));
  return Response.json({ businesses: out }, { headers: { 'cache-control': 'public, max-age=60' } });
}

// GET /api/site -> public site settings ; POST /api/admin/site -> save (admin)
const DEFAULT_SITE = { whatsappNumber: '', email: '', instagram: '' };
export async function getSite({ env }) {
  const s = (await env.REVIEW_KV.get('site:settings', 'json')) || {};
  return json({ ...DEFAULT_SITE, ...s });
}
export async function saveSite({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const s = {
    whatsappNumber: String(b.whatsappNumber || '').replace(/\D/g, '').slice(0, 15),
    email: String(b.email || '').trim().slice(0, 120),
    instagram: String(b.instagram || '').trim().slice(0, 300)
  };
  await env.REVIEW_KV.put('site:settings', JSON.stringify(s));
  return json({ ok: true, settings: s });
}
