import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;

  if (!username || !password) return res.status(400).json({ error: "Username and password required" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // Username එක දැනටමත් තියෙනවද බලනවා
    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    // Password එක Hash කරනවා
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // අලුත් API Key එකක් හදනවා (උදා: shaggy_xxxxxx)
    const apiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;

    // Database එකට Save කරනවා
    await db.collection("users").insertOne({
      username,
      password: hashedPassword,
      apiKey,
      requestsRemaining: 150, // Starter requests
      createdAt: new Date()
    });

    res.status(201).json({ message: "User created successfully", apiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
