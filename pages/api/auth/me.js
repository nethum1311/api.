import clientPromise from '../../../lib/db';
import { parse } from 'cookie';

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

    // මේ ඩේටා ටික තමයි ෆ්‍රන්ට් එන්ඩ් එකට යන්නේ
    res.status(200).json({ 
      username: user.username, 
      email: user.email, 
      apiKey: user.apiKey, 
      requestsRemaining: user.requestsRemaining 
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
