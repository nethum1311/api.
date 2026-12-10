import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { expireCredits, adsReady, newBatch } from '../../../lib/credits';

const DAY = 24 * 60 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: 'Please login first.' });

  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    let user = await db.collection('users').findOne({ apiKeyHash });
    if (!user) return res.status(401).json({ error: 'Session expired. Please login again.' });
    user = await expireCredits(db, user);

    const last = user.lastSpin ? new Date(user.lastSpin).getTime() : 0;
    if (Date.now() - last < DAY) return res.status(400).json({ error: 'You can spin once every 24 hours.' });
    if (!adsReady(user)) return res.status(403).json({ error: 'Visit both sponsor links (5 seconds each) to unlock the spin.' });

    const reward = Math.random() > 0.5 ? 40 : 20;
    const batch = newBatch(reward, 'spin');
    const cutoff = new Date(Date.now() - DAY);
    const result = await db.collection('users').updateOne(
      { _id: user._id, $or: [{ lastSpin: { $exists: false } }, { lastSpin: null }, { lastSpin: { $lte: cutoff } }] },
      { $push: { freeBatches: batch }, $inc: { requestsRemaining: reward }, $set: { lastSpin: new Date() }, $unset: { adTasks: 1 } }
    );
    if (!result.modifiedCount) return res.status(400).json({ error: 'Already spun today.' });

    res.status(200).json({ reward, expiresAt: batch.expiresAt });
  } catch (error) {
    console.error('spin error:', error);
    res.status(500).json({ error: 'Server error' });
  }
}
