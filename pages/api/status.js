import clientPromise from '../../lib/db';
import { getClientInfo } from '../../lib/track';
import { getGlobalStats, getLast24h } from '../../lib/stats';
import { getSettings } from '../../lib/settings';
import { ALL_ENDPOINTS, CATEGORIES } from '../../lib/endpoints';

const REGIONS = {
  arn: 'Stockholm', bom: 'Mumbai', cdg: 'Paris', cle: 'Cleveland', cpt: 'Cape Town', dub: 'Dublin', dxb: 'Dubai',
  fra: 'Frankfurt', gru: 'São Paulo', hkg: 'Hong Kong', hnd: 'Tokyo', iad: 'Washington', icn: 'Seoul', kix: 'Osaka',
  lhr: 'London', pdx: 'Portland', sfo: 'San Francisco', sin: 'Singapore', syd: 'Sydney',
};
let platformStart = null;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const info = getClientInfo(req);

  // Edge region (x-vercel-id = "sin1::iad1::...") - provider නම පෙන්නන්නේ නෑ
  const edgeCode = (req.headers['x-vercel-id'] || '').split('::')[0].replace(/\d+$/, '') || 'local';
  const edge = { code: edgeCode.toUpperCase(), city: REGIONS[edgeCode] || 'Global edge' };

  let database = { connected: false, ms: null };
  let stats = { totalCalls: 0 }, day = { calls: 0, errors: 0, avgMs: 0, successRate: 100, hourly: [] }, users = 0, settings = {};
  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    const t0 = Date.now();
    await db.command({ ping: 1 });
    database = { connected: true, ms: Date.now() - t0 };

    if (!platformStart) {
      const first = await db.collection('users').find({}, { projection: { createdAt: 1 } }).sort({ createdAt: 1 }).limit(1).toArray();
      platformStart = first[0]?.createdAt || new Date();
    }
    [stats, day, users, settings] = await Promise.all([
      getGlobalStats(db), getLast24h(db), db.collection('users').estimatedDocumentCount(), getSettings(db),
    ]);
  } catch (e) {}

  const status = settings.maintenance ? 'maintenance' : !database.connected ? 'down' : day.calls > 20 && day.successRate < 80 ? 'degraded' : 'online';

  res.status(200).json({
    you: { ip: info.ip, city: info.city, country: info.country },
    status,
    platformStart,
    edge,
    database,
    endpoints: { total: ALL_ENDPOINTS.length, categories: CATEGORIES.length },
    totalCalls: stats.totalCalls,
    users,
    day,
  });
}
