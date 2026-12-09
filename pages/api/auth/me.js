import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { decryptKey } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(404).json({ error: "User not found" });

    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: decryptKey(user.encryptedApiKey), 
      requestsRemaining: user.requestsRemaining,
      role: user.email === process.env.ADMIN_EMAIL ? 'admin' : 'user',
      level: user.level || 'normal'
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
