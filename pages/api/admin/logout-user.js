import clientPromise from '../../../lib/db';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { parse } from 'cookie';
import { encryptKey } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const cookies = parse(req.headers.cookie || '');
  const adminApiKey = cookies.shaggy_token;
  const { userId } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඇඩ්මින් චෙක් එක
    const adminUser = await db.collection("users").findOne({ apiKeyHash: adminApiKey });
    if (!adminUser || adminUser.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    const newRaw = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    const newHash = crypto.createHash('sha256').update(newRaw).digest('hex');
    const newEnc = encryptKey(newRaw);

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: { apiKeyHash: newHash, encryptedApiKey: newEnc } }
    );

    res.status(200).json({ message: "User logged out successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
