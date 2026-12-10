import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { encryptKey } from '../../../lib/security';
import { newBatch } from '../../../lib/credits';
import { TURNSTILE_SECRET_KEY } from '../../../config';

async function verifyTurnstile(token) {
  try {
    const res = await axios.post('https://challenges.cloudflare.com/turnstile/v0/siteverify', new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    return res.data.success;
  } catch (error) { return false; }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, turnstileToken } = req.body;

  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed." });

  if (!username || !password || !email) return res.status(400).json({ error: "Required fields missing" });
  
  // පාස්වර්ඩ් එකේ අවම දිග බලනවා
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters long." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");

    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const existingEmail = await db.collection("users").findOne({ email });
    if (existingEmail) return res.status(400).json({ error: "Email already registered" });

    const rawApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    const encryptedApiKey = encryptKey(rawApiKey);
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    await db.collection("users").insertOne({
      username, email, password: await bcrypt.hash(password, 10), 
      encryptedApiKey, apiKeyHash, requestsRemaining: 150,
      freeBatches: [newBatch(150, 'welcome')], 
      totalRequests: 0, createdAt: new Date(),
      lastAdWatch: new Date() 
    });

    res.status(201).json({ message: "Success", apiKey: rawApiKey });
  } catch (error) { 
    console.error("Register API Error:", error);
    // මෙතනින් ඇත්තම Error එක Frontend එකට යනවා
    res.status(500).json({ error: "Server error", details: error.message }); 
  }
}
