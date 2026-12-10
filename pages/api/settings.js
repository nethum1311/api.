import clientPromise from '../../lib/db';
import { getSettings } from '../../lib/settings';

// Public: announcement + maintenance විතරයි
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');
  try {
    const client = await clientPromise;
    const s = await getSettings(client.db('shaggy_api'));
    res.status(200).json({ announcement: s.announcement, announcementType: s.announcementType, maintenance: s.maintenance, updatedAt: s.updatedAt || null });
  } catch (e) {
    res.status(200).json({ announcement: '', maintenance: false });
  }
}
