import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { decryptKey } from '../../../lib/security';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    let user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(404).json({ error: "User not found" });

    let isActive = true;
    if (user.lastAdWatch) {
      if ((new Date() - new Date(user.lastAdWatch)) / (1000 * 60 * 60 * 24) > 3) {
        isActive = false;
        await db.collection("users").updateOne({ _id: user._id }, { $set: { requestsRemaining: 0 } });
        user.requestsRemaining = 0;
      }
    } else {
      isActive = false;
    }

    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: decryptKey(user.encryptedApiKey), // මෙතනින් තමයි ඇත්තම කී එක හදන්නේ
      requestsRemaining: user.requestsRemaining, 
      role: user.email === ADMIN_EMAIL ? 'admin' : 'user', 
      isActive: isActive 
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
