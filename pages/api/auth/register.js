import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { encryptKey } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, refCode } = req.body;

  if (!username || !password || !email) return res.status(400).json({ error: "Required fields missing" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api"); // Database Name එක හරියටම මෙතන දාලා තියෙන්න ඕනේ

    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const rawApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    const encryptedApiKey = encryptKey(rawApiKey);
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    if (refCode) {
      await db.collection("users").updateOne({ username: refCode }, { $inc: { requestsRemaining: 20 } });
    }

    await db.collection("users").insertOne({
      username, 
      email, 
      password: await bcrypt.hash(password, 10), 
      encryptedApiKey, 
      apiKeyHash, 
      requestsRemaining: 150, 
      totalRequests: 0, 
      referredBy: refCode || null, 
      createdAt: new Date(),
      lastAdWatch: new Date() 
    });

    res.status(201).json({ message: "Success", apiKey: rawApiKey });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
}
