import clientPromise from '../../../lib/db';
import { parse } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  // කුකී එකෙන් යූසර්ව අල්ලගන්නවා
  const cookies = parse(req.headers.cookie || '');
  const apiKey = cookies.shaggy_token;

  if (!apiKey) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඇඩ්මින්ද කියලා චෙක් කරනවා
    const user = await db.collection("users").findOne({ apiKey: apiKey });
    if (!user || user.email !== 'ytshaggy04@gmail.com') {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    // ඔක්කොම orders අලුත්ම එක උඩින් එන්න ගන්නවා
    const orders = await db.collection("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
