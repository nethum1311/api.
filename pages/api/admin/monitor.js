import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';
import { getGlobalStats, getLast24h } from '../../../lib/stats';

const ONLINE_MS = 2 * 60 * 1000;
const ACTIVE_MS = 3 * 24 * 60 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    if (!(await getAdmin(db, req))) return res.status(403).json({ error: 'Admin only' });

    const now = Date.now();
    const users = db.collection('users');
    const fields = { projection: { username: 1, email: 1, lastSeen: 1, lastIp: 1, lastCountry: 1, lastCity: 1, lastDevice: 1, requestsRemaining: 1 } };

    const [totalUsers, activeAccounts, online, logins, global, day, banned] = await Promise.all([
      users.countDocuments({}),
      users.countDocuments({ lastAdWatch: { $gt: new Date(now - ACTIVE_MS) } }),
      users.find({ lastSeen: { $gt: new Date(now - ONLINE_MS) } }, fields).sort({ lastSeen: -1 }).limit(100).toArray(),
      db.collection('login_logs').find({}, { projection: { userAgent: 0 } }).sort({ at: -1 }).limit(60).toArray(),
      getGlobalStats(db),
      getLast24h(db),
      users.countDocuments({ banned: true }),
    ]);

    res.status(200).json({ stats: { totalUsers, activeAccounts, online: online.length, banned, totalCalls: global.totalCalls, calls24h: day.calls, errors24h: day.errors, avgMs: day.avgMs, successRate: day.successRate }, online, logins });
  } catch (e) {
    console.error('monitor error:', e);
    res.status(500).json({ error: 'Server error' });
  }
}
