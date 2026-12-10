import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { expireCredits, adsReady, newBatch, DAILY_REWARD } from '../../../lib/credits';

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

    const last = user.lastDailyClaim ? new Date(user.lastDailyClaim).getTime() : 0;
    if (Date.now() - last < DAY) return res.status(400).json({ error: 'You already claimed today. Come back after the timer ends.' });
    if (!adsReady(user)) return res.status(403).json({ error: 'Visit both sponsor links (5 seconds each) to unlock this reward.' });

    const batch = newBatch(DAILY_REWARD, 'daily');
    const cutoff = new Date(Date.now() - DAY);
    // එකම වෙලාවේ දෙපාරක් claim කරන එක නවත්තනවා
    const result = await db.collection('users').updateOne(
      { _id: user._id, $or: [{ lastDailyClaim: { $exists: false } }, { lastDailyClaim: null }, { lastDailyClaim: { $lte: cutoff } }] },
      {
        $push: { freeBatches: batch },
        $inc: { requestsRemaining: DAILY_REWARD },
        $set: { lastDailyClaim: new Date(), lastAdWatch: new Date() },
        $unset: { adTasks: 1 },
      }
    );
    if (!result.modifiedCount) return res.status(400).json({ error: 'Already claimed.' });

    res.status(200).json({ message: `Claimed ${DAILY_REWARD} requests!`, expiresAt: batch.expiresAt });
  } catch (error) {
    console.error('claim-daily error:', error);
    res.status(500).json({ error: 'Server error' });
  }
}
