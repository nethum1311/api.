import clientPromise from '../../lib/db';
import { getGlobalStats } from '../../lib/stats';

export default async function handler(req, res) {
  // CDN එකේ තත්පරයක් cache කරනවා - visitors ගොඩක් හිටියත් DB එකට load නෑ
  res.setHeader('Cache-Control', 'public, s-maxage=1, stale-while-revalidate=5');
  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    const [users, g] = await Promise.all([db.collection('users').estimatedDocumentCount(), getGlobalStats(db)]);
    res.status(200).json({ users, requests: g.totalCalls, uptime: '99.9%', freeReqs: 150 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}
