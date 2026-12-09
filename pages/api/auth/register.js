import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { encryptKey, generateFingerprint } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, refCode, turnstileToken } = req.body;

  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "unknown";
    const userAgent = req.headers['user-agent'] || "unknown";
    const fingerprint = generateFingerprint(ip, userAgent);

    const existingIpUser = await db.collection("users").findOne({ fingerprint });
    let accountLevel = existingIpUser ? "suspicious" : "normal";

    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const rawApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    const encryptedApiKey = encryptKey(rawApiKey);
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    if (refCode && accountLevel === "normal") {
      await db.collection("users").updateOne({ username: refCode }, { $inc: { requestsRemaining: 20 } });
    }

    await db.collection("users").insertOne({
      username, email, password: await bcrypt.hash(password, 10), 
      encryptedApiKey, apiKeyHash, requestsRemaining: 150, 
      totalRequests: 0, referredBy: refCode || null, fingerprint, 
      level: accountLevel, createdAt: new Date()
    });

    res.status(201).json({ message: "Success", apiKey: rawApiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
