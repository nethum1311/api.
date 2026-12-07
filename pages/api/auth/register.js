import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, refCode } = req.body;

  if (!username || !password || !email) return res.status(400).json({ error: "Required fields missing" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const apiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;

    if (refCode) {
      await db.collection("users").updateOne(
        { username: refCode }, 
        { $inc: { requestsRemaining: 20 } } 
      );
    }

    await db.collection("users").insertOne({
      username, 
      email, 
      password: hashedPassword, 
      apiKey, 
      requestsRemaining: 150, 
      referredBy: refCode || null, 
      createdAt: new Date()
    });
    res.status(201).json({ message: "Success", apiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
