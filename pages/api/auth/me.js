import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const cookies = parse(req.headers.cookie || '');
  const apiKey = cookies.shaggy_token;

  if (!apiKey) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKey: apiKey });
    
    if (!user) return res.status(404).json({ error: "User not found" });

    // ඊමේල් එක ඇඩ්මින් එකට මැච් වෙනවා නම් විතරක් 'admin' කියලා එවනවා
    const role = user.email === ADMIN_EMAIL ? 'admin' : 'user';

    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: user.apiKey, 
      requestsRemaining: user.requestsRemaining,
      role: role 
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
