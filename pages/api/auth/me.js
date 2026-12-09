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
    let user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(404).json({ error: "User not found" });

    // --- දවස් 3ක Expire Logic එක ---
    let isActive = true;
    if (user.lastAdWatch) {
      const lastWatch = new Date(user.lastAdWatch);
      const now = new Date();
      const diffDays = (now - lastWatch) / (1000 * 60 * 60 * 24);
      
      if (diffDays > 3) {
        isActive = false;
        // දවස් 3ක් පරණ නම් කොයින්ස් 0 කරනවා
        await db.collection("users").updateOne({ _id: user._id }, { $set: { requestsRemaining: 0 } });
        user.requestsRemaining = 0;
      }
    } else {
      isActive = false; // කලින් කවදාවත් ඇඩ්ස් බලලා නැත්නම්
    }
    // -------------------------------

    // Client Data Leak නොවෙන්න පේන්න ඕන දේවල් විතරක් යවනවා
    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: decryptKey(user.encryptedApiKey), 
      requestsRemaining: user.requestsRemaining,
      role: user.email === process.env.ADMIN_EMAIL ? 'admin' : 'user',
      isActive: isActive,
      level: user.level || 'normal'
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
