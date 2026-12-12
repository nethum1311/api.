import axios from 'axios';
import crypto from 'crypto';
import clientPromise from '../../../lib/db';
import { SECRET_ROUTES } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';
import { brandResponse } from '../../../lib/brand';
import { expireCredits, consumeCredit } from '../../../lib/credits';
import { recordCall } from '../../../lib/stats';
import { getSettings } from '../../../lib/settings';
import { logRequest } from '../../../lib/requestLog';
import { upstreamFor } from '../../../lib/upstream';

export const config = { maxDuration: 30 };

// එකම request එක ආයේ ආවොත් upstream එකට යන්නේ නැතුව cache එකෙන් දෙනවා (speed)
const cache = new Map();
const CACHE_TTL = 2 * 60 * 1000;
const CACHE_MAX = 300;
const upstream = axios.create({ timeout: 25000, headers: { 'Accept-Encoding': 'gzip, deflate, br' } });

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'x-api-key');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query;
  const apiKey = (api_key || req.headers['x-api-key'] || '').toString().trim();
  if (!slug || slug.length === 0) return res.status(400).json({ status: false, error: 'Invalid Request' });
  if (!apiKey) return res.status(401).json({ status: false, error: 'API Key required.' });

  const fullPath = slug.join('/');
  const route = SECRET_ROUTES[fullPath];
  if (!route) return res.status(404).json({ status: false, error: 'Endpoint not found.' });
  if (route.comingSoon) return res.status(503).json({ status: false, error: 'This endpoint is coming soon.' });

  const client = await clientPromise;
  const db = client.db('shaggy_api');
  const hash = crypto.createHash('sha256').update(apiKey).digest('hex');

  // Settings, rate limit, user lookup තුනම එකවර (කලින් එකින් එක)
  const [settings, rate, found] = await Promise.all([
    getSettings(db),
    checkRateLimit(db, hash),
    db.collection('users').findOne({ apiKeyHash: hash }),
  ]);

  if (settings.maintenance) return res.status(503).json({ status: false, error: 'API is under maintenance. Please try again soon.' });
  if (settings.disabledEndpoints?.includes(`/${fullPath}`)) return res.status(503).json({ status: false, error: 'This endpoint is temporarily disabled.' });
  if (!found) return res.status(401).json({ status: false, error: 'Invalid API Key' });
  if (found.banned) return res.status(403).json({ status: false, error: 'This account has been banned.' });
  if (!rate.isAllowed) return res.status(429).json({ status: false, error: 'Rate limit exceeded. Max 60/min.' });

  const user = await expireCredits(db, found);
  if (user.requestsRemaining <= 0) return res.status(403).json({ status: false, error: 'No requests left. Claim free requests at https://free.shaggytech.online/free' });

  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  query.sort();
  const cacheKey = `${fullPath}?${query}`;
  const cacheable = !fullPath.startsWith('v1/ai/');
  const t0 = Date.now();

  try {
    let data;
    const hit = cacheable && cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL) {
      data = hit.data;
      res.setHeader('X-Cache', 'HIT');
    } else {
      const up = upstreamFor(route);
      query.append(up.keyParam, up.key);
      const r = await upstream.get(`${up.base}/${route.path}?${query}`);
      data = brandResponse(r.data);
      if (cacheable && data?.status !== false && data?.success !== false) {
        if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
        cache.set(cacheKey, { at: Date.now(), data });
      }
      res.setHeader('X-Cache', 'MISS');
    }

    const ms = Date.now() - t0;
    await Promise.all([
      consumeCredit(db, user),
      recordCall(db, { ok: true, ms }),
      logRequest(db, req, { user, endpoint: `/${fullPath}`, params, status: 200, ok: true, ms, cache: res.getHeader('X-Cache') === 'HIT' }),
    ]);
    res.setHeader('X-Response-Time', `${Date.now() - t0}ms`);
    res.status(200).json(data);
  } catch (error) {
    console.error('Proxy Error:', fullPath, error.message);
    await Promise.all([
      recordCall(db, { ok: false, ms: Date.now() - t0 }),
      logRequest(db, req, { user, endpoint: `/${fullPath}`, params, status: 502, ok: false, ms: Date.now() - t0 }),
    ]);
    res.status(502).json({ status: false, error: 'Service temporarily unavailable.' });
  }
}
