import clientPromise from '../../../lib/db';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const cookies = parse(req.headers.cookie || '');
  const adminApiKey = cookies.shaggy_token;
  const { userId } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඇඩ්මින් චෙක් කිරීම
    const adminUser = await db.collection("users").findOne({ apiKey: adminApiKey });
    if (!adminUser || adminUser.email !== ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    // යූසර්ගේ API Key එක අලුත් එකකට මාරු කිරීම (මේකෙන් එයා ලොග් අවුට් වෙනවා)
    const newApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: { apiKey: newApiKey } }
    );

    res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
