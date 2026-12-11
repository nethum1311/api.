import axios from 'axios';
import crypto from 'crypto';
import clientPromise from '../../../lib/db';
import { SECRET_ROUTES } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';
import { brandResponse } from '../../../lib/brand';
import { expireCredits, consumeCredit } from '../../../lib/credits';
import { recordCall } from '../../../lib/stats';
import { getSettings } from '../../../lib/settings';
import { FRIEND_API_URL, FRIEND_API_KEY, SUPUN_API_URL, SUPUN_API_KEY } from '../../../config';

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

  const query = new URLSearchParams(params);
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
      const secondary = route.target === 'secondary';
      query.append(secondary ? 'apikey' : 'api_key', secondary ? SUPUN_API_KEY : FRIEND_API_KEY);
      const r = await upstream.get(`${secondary ? SUPUN_API_URL : FRIEND_API_URL}/${route.path}?${query}`);
      data = brandResponse(r.data);
      if (cacheable && data?.status !== false && data?.success !== false) {
        if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
        cache.set(cacheKey, { at: Date.now(), data });
      }
      res.setHeader('X-Cache', 'MISS');
    }

    await Promise.all([consumeCredit(db, user), recordCall(db, { ok: true, ms: Date.now() - t0 })]);
    res.setHeader('X-Response-Time', `${Date.now() - t0}ms`);
    res.status(200).json(data);
  } catch (error) {
    console.error('Proxy Error:', fullPath, error.message);
    await recordCall(db, { ok: false, ms: Date.now() - t0 });
    res.status(502).json({ status: false, error: 'Service temporarily unavailable.' });
  }
}
