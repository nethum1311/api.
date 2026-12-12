import { ObjectId } from 'mongodb';
import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';

// ශ්‍රී ලංකා වෙලාව අනුව දවසක් (UTC+5:30)
const LK_OFFSET = 5.5 * 60 * 60 * 1000;
function dayRange(dateStr) {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  const base = y ? Date.UTC(y, m - 1, d) : Math.floor((Date.now() + LK_OFFSET) / 864e5) * 864e5;
  const start = new Date(base - LK_OFFSET);
  return { start, end: new Date(start.getTime() + 864e5) };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const client = await clientPromise;
  const db = client.db('shaggy_api');
  if (!(await getAdmin(db, req))) return res.status(403).json({ error: 'Admin only' });

  const { date, user, q } = req.query;
  const { start, end } = dayRange(date);
  const logs = db.collection('request_logs');
  const range = { at: { $gte: start, $lt: end } };

  // ── එක user කෙනෙක්ගේ requests ──
  if (user) {
    let userId;
    try { userId = new ObjectId(user); } catch { return res.status(400).json({ error: 'Invalid user' }); }
    const match = { ...range, userId };
    const [items, byEndpoint, hourly, profile] = await Promise.all([
      logs.find(match).sort({ at: -1 }).limit(500).toArray(),
      logs.aggregate([{ $match: match }, { $group: { _id: '$endpoint', count: { $sum: 1 }, errors: { $sum: { $cond: ['$ok', 0, 1] } } } }, { $sort: { count: -1 } }]).toArray(),
      logs.aggregate([{ $match: match }, { $group: { _id: { $hour: { date: '$at', timezone: '+05:30' } }, count: { $sum: 1 } } }]).toArray(),
      db.collection('users').findOne({ _id: userId }, { projection: { username: 1, email: 1, requestsRemaining: 1, lastIp: 1, lastCountry: 1, banned: 1 } }),
    ]);
    const hours = Array.from({ length: 24 }, (_, h) => hourly.find((x) => x._id === h)?.count || 0);
    return res.status(200).json({ day: { start, end }, user: profile, total: items.length, byEndpoint, hours, items });
  }

  // ── දවසේ හැම user කෙනෙක්ගෙම සාරාංශය ──
  const match = { ...range, userId: { $ne: null } };
  if (q) match.username = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

  const [users, totals, hourly, topEndpoints] = await Promise.all([
    logs.aggregate([
      { $match: match },
      { $group: { _id: { u: '$userId', e: '$endpoint' }, username: { $first: '$username' }, n: { $sum: 1 }, err: { $sum: { $cond: ['$ok', 0, 1] } }, ms: { $sum: '$ms' }, last: { $max: '$at' }, ips: { $addToSet: '$ip' } } },
      { $sort: { n: -1 } },
      { $group: { _id: '$_id.u', username: { $first: '$username' }, count: { $sum: '$n' }, errors: { $sum: '$err' }, totalMs: { $sum: '$ms' }, last: { $max: '$last' }, topEndpoint: { $first: '$_id.e' }, endpoints: { $sum: 1 }, ips: { $push: '$ips' } } },
      { $sort: { count: -1 } },
      { $limit: 300 },
    ]).toArray(),
    logs.aggregate([{ $match: range }, { $group: { _id: null, total: { $sum: 1 }, errors: { $sum: { $cond: ['$ok', 0, 1] } }, cached: { $sum: { $cond: ['$cache', 1, 0] } }, users: { $addToSet: '$userId' } } }]).toArray(),
    logs.aggregate([{ $match: range }, { $group: { _id: { $hour: { date: '$at', timezone: '+05:30' } }, count: { $sum: 1 } } }]).toArray(),
    logs.aggregate([{ $match: range }, { $group: { _id: '$endpoint', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]).toArray(),
  ]);

  const t = totals[0] || { total: 0, errors: 0, cached: 0, users: [] };
  res.status(200).json({
    day: { start, end },
    totals: { requests: t.total, errors: t.errors, cached: t.cached, users: t.users.length },
    hours: Array.from({ length: 24 }, (_, h) => hourly.find((x) => x._id === h)?.count || 0),
    topEndpoints,
    users: users.map((u) => ({
      userId: u._id, username: u.username, count: u.count, errors: u.errors,
      avgMs: u.count ? Math.round(u.totalMs / u.count) : 0, last: u.last, topEndpoint: u.topEndpoint,
      endpoints: u.endpoints, ips: [...new Set(u.ips.flat())].length,
    })),
  });
}
