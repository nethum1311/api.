import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';
import { GEMINI_API_KEY, GEMINI_MODEL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const client = await clientPromise;
  const db = client.db('shaggy_api');
  if (!(await getAdmin(db, req))) return res.status(403).json({ error: 'Admin only' });

  const logs = db.collection('ai_logs');
  const day = new Date(Date.now() - 864e5);
  const week = new Date(Date.now() - 7 * 864e5);

  const summarize = (since) => logs.aggregate([
    { $match: { at: { $gt: since } } },
    { $group: {
      _id: null, messages: { $sum: 1 }, errors: { $sum: { $cond: ['$ok', 0, 1] } }, images: { $sum: '$images' },
      totalMs: { $sum: '$ms' }, users: { $addToSet: { $ifNull: ['$username', '$ip'] } },
      gemini: { $sum: { $cond: [{ $eq: ['$provider', 'gemini'] }, 1, 0] } },
    } },
  ]).toArray().then(([r]) => r ? {
    messages: r.messages, errors: r.errors, images: r.images, uniqueUsers: r.users.length,
    avgMs: r.messages ? Math.round(r.totalMs / r.messages) : 0, gemini: r.gemini, backup: r.messages - r.gemini - r.errors,
  } : { messages: 0, errors: 0, images: 0, uniqueUsers: 0, avgMs: 0, gemini: 0, backup: 0 });

  const [d1, d7, topUsers, recent] = await Promise.all([
    summarize(day),
    summarize(week),
    logs.aggregate([
      { $match: { at: { $gt: week } } },
      { $group: { _id: { $ifNull: ['$username', '$ip'] }, guest: { $first: { $eq: ['$username', null] } }, count: { $sum: 1 }, last: { $max: '$at' } } },
      { $sort: { count: -1 } }, { $limit: 10 },
    ]).toArray(),
    logs.find({}).sort({ at: -1 }).limit(50).toArray(),
  ]);

  res.status(200).json({ engine: GEMINI_API_KEY ? `Gemini (${GEMINI_MODEL})` : 'Backup (text only)', photos: !!GEMINI_API_KEY, day: d1, week: d7, topUsers, recent });
}
