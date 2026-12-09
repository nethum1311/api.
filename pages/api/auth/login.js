import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ username });
    
    if (!user) return res.status(400).json({ error: "User not found" });
    if (!await bcrypt.compare(password, user.password)) return res.status(400).json({ error: "Invalid password" });

    // apiKeyHash එක නැත්නම් අලුතෙන් හදනවා (පරණ යූසර්ස්ලාට)
    let hashToUse = user.apiKeyHash;
    if (!hashToUse && user.apiKey) {
       hashToUse = require('crypto').createHash('sha256').update(user.apiKey).digest('hex');
       await db.collection("users").updateOne({ _id: user._id }, { $set: { apiKeyHash: hashToUse } });
    }

    const cookie = serialize('shaggy_token', hashToUse, {
      path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Login successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
}
