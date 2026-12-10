import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { AD_SECONDS } from '../../../lib/credits';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: 'Please login first.' });

  const { action, slot } = req.body || {};
  const s = Number(slot);
  if (![1, 2].includes(s) || !['start', 'complete'].includes(action)) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  const key = `adTasks.s${s}`;

  try {
    const client = await clientPromise;
    const db = client.db('shaggy_api');
    const user = await db.collection('users').findOne({ apiKeyHash });
    if (!user) return res.status(401).json({ error: 'Session expired. Please login again.' });

    if (action === 'start') {
      await db.collection('users').updateOne({ _id: user._id }, { $set: { [key]: { startedAt: new Date() } } });
      return res.status(200).json({ ok: true });
    }

    const task = user.adTasks?.[`s${s}`];
    if (!task?.startedAt) return res.status(400).json({ error: 'Open the sponsor link first.' });

    const elapsed = Date.now() - new Date(task.startedAt).getTime();
    // Network delay එකට තත්පර 0.5ක ඉඩක්
    if (elapsed < AD_SECONDS * 1000 - 500) {
      await db.collection('users').updateOne({ _id: user._id }, { $unset: { [key]: 1 } });
      return res.status(400).json({ error: `You came back too early. Stay at least ${AD_SECONDS} seconds.` });
    }
    if (elapsed > 30 * 60 * 1000) {
      await db.collection('users').updateOne({ _id: user._id }, { $unset: { [key]: 1 } });
      return res.status(400).json({ error: 'Task timed out. Please open the link again.' });
    }

    await db.collection('users').updateOne({ _id: user._id }, { $set: { [`${key}.doneAt`]: new Date() } });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('ad-task error:', e);
    res.status(500).json({ error: 'Server error' });
  }
}
