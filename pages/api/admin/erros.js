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
    if (!user || user.email !== ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    // අන්තිම Errors 50 විතර ගන්නවා
    const errors = await db.collection("error_logs").find({}).sort({ timestamp: -1 }).limit(50).toArray();
    res.status(200).json(errors);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
