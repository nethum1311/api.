import clientPromise from '../../../lib/db';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const cookies = parse(req.headers.cookie || '');
  const adminApiKeyHash = cookies.shaggy_token;
  const { userId } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const adminUser = await db.collection("users").findOne({ apiKeyHash: adminApiKeyHash });
    if (!adminUser || adminUser.email !== ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    const newHash = crypto.randomBytes(16).toString('hex');
    
    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: { apiKeyHash: newHash } }
    );

    res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
