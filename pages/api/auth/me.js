import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';
import { decryptKey } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const cookies = parse(req.headers.cookie || '');
  const apiKeyHash = cookies.shaggy_token;

  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKeyHash: apiKeyHash });
    
    if (!user) return res.status(404).json({ error: "User not found" });

    const role = user.email === ADMIN_EMAIL ? 'admin' : 'user';
    
    // එන්ක්‍රිප්ට් කරපු Key එක ආයේ ඇත්ත එකට හරවනවා
    const decryptedApiKey = decryptKey(user.encryptedApiKey);

    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: decryptedApiKey, // දැන් මේක පේන්නේ Dashboard එකේ විතරයි
      requestsRemaining: user.requestsRemaining,
      role: role 
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
