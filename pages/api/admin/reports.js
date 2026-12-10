import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const cookies = parse(req.headers.cookie || '');
  const apiKeyHash = cookies.shaggy_token;

  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKeyHash });
    
    if (!user || user.email !== ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    const reports = await db.collection("reports").find({}).sort({ createdAt: -1 }).toArray();
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
