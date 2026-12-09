import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config'; // 👈 Secret Key එක
import { encryptKey, generateFingerprint } from '../../../lib/security';

// Cloudflare එකට ටෝකන් එක යවලා චෙක් කරන function එක
async function verifyTurnstile(token) {
  try {
    const res = await axios.post(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token }).toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    return res.data.success;
  } catch (error) { return false; }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, refCode, turnstileToken } = req.body;

  // Turnstile චෙක් කිරීම
  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed." });

  if (!username || !password || !email) return res.status(400).json({ error: "Required fields missing" });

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
      level: accountLevel, createdAt: new Date(),
      lastAdWatch: new Date() // මුලින්ම අක්ටිව් කරලා තියමු
    });

    res.status(201).json({ message: "Success", apiKey: rawApiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
