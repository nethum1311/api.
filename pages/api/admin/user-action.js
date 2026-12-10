import { ObjectId } from 'mongodb';
import clientPromise from '../../../lib/db';
import { getAdmin } from '../../../lib/adminAuth';
import { generateApiKeyRecord } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const client = await clientPromise;
  const db = client.db('shaggy_api');
  const admin = await getAdmin(db, req);
  if (!admin) return res.status(403).json({ error: 'Admin only' });

  const { userId, action, value } = req.body || {};
  let _id;
  try { _id = new ObjectId(userId); } catch { return res.status(400).json({ error: 'Invalid user' }); }
  if (String(_id) === String(admin._id) && ['ban', 'delete', 'resetKey'].includes(action)) {
    return res.status(400).json({ error: 'You cannot do that to your own admin account.' });
  }
  const users = db.collection('users');

  switch (action) {
    case 'ban': {
      // Ban + key එක වෙනස් කරනවා (ඒ වෙලාවෙම logout වෙනවා)
      const rec = generateApiKeyRecord();
      await users.updateOne({ _id }, { $set: { banned: true, bannedAt: new Date(), banReason: String(value || '').slice(0, 200), apiKeyHash: rec.apiKeyHash, encryptedApiKey: rec.encryptedApiKey } });
      break;
    }
    case 'unban':
      await users.updateOne({ _id }, { $set: { banned: false }, $unset: { banReason: 1, bannedAt: 1 } });
      break;
    case 'setCoins': {
      const n = parseInt(value, 10);
      if (isNaN(n) || n < 0) return res.status(400).json({ error: 'Invalid amount' });
      // Free batches අයින් කරලා balance එක හරියටම මේ ගානට දානවා
      await users.updateOne({ _id }, { $set: { requestsRemaining: n, freeBatches: [] } });
      break;
    }
    case 'resetKey': {
      const rec = generateApiKeyRecord();
      await users.updateOne({ _id }, { $set: { apiKeyHash: rec.apiKeyHash, encryptedApiKey: rec.encryptedApiKey } });
      break;
    }
    case 'delete':
      await users.deleteOne({ _id });
      break;
    default:
      return res.status(400).json({ error: 'Unknown action' });
  }
  res.status(200).json({ ok: true });
}
