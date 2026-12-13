import { SLUG_RE, sha, month, json } from '../../lib/shared.js';
// POST /api/review
//  {action:'pick', biz, texts:[...]} -> {index} first draft never used before for this business
//  {action:'mark', biz, text}        -> marks the copied review as used (+ monthly count)
const YEAR = 60 * 60 * 24 * 365;
export async function onRequestPost({ request, env }) {
  let body; try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
  const biz = String(body.biz || '').toLowerCase();
  if (!SLUG_RE.test(biz)) return json({ error: 'bad_biz' }, 400);
  const KV = env.REVIEW_KV;

  if (body.action === 'pick') {
    const texts = (Array.isArray(body.texts) ? body.texts : []).slice(0, 20).map(t => String(t).slice(0, 3000));
    const hits = await Promise.all(texts.map(async t => KV.get(`used:${biz}:${await sha(t)}`)));
    return json({ index: hits.findIndex(h => !h) });
  }

  if (body.action === 'mark') {
    const text = String(body.text || '').slice(0, 3000);
    if (text.trim().length < 10) return json({ error: 'too_short' }, 400);
    if (!(await KV.get('biz:' + biz))) return json({ error: 'not_found' }, 404);
    const key = `used:${biz}:${await sha(text)}`;
    if (!(await KV.get(key))) {
      await KV.put(key, new Date().toISOString(), { expirationTtl: YEAR });
      const sk = `stat:${biz}:${month()}`;
      const n = parseInt((await KV.get(sk)) || '0', 10) + 1;
      await KV.put(sk, String(n));
    }
    return json({ ok: true });
  }
  return json({ error: 'bad_action' }, 400);
}
