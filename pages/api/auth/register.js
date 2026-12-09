import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config';
import { encryptKey, generateFingerprint } from '../../../lib/security';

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

  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed." });

  if (!username || !password || !email) return res.status(400).json({ error: "Required fields missing" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");

    // --- DEVICE FINGERPRINT LIMIT ---
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "unknown";
    const userAgent = req.headers['user-agent'] || "unknown";
    const fingerprint = generateFingerprint(ip, userAgent);

    const recentSignup = await db.collection("users").findOne({ fingerprint });
    if (recentSignup) {
      return res.status(429).json({ error: "A device on this network has already created an account." });
    }
    // --------------------------------

    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const existingEmail = await db.collection("users").findOne({ email });
    if (existingEmail) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // API Key එක Generate කරනවා
    const rawApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    
    // API Key එක Encrypt කරනවා (ඩේටාබේස් එකේ තියෙන්නේ මේක)
    const encryptedApiKey = encryptKey(rawApiKey);
    
    // ලේසියෙන් හොයාගන්න Hash එකක් හදනවා
    const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    // රෙෆරල් චෙක් එක (එකම IP එකෙන් නම් රෙෆරල් දෙන්නේ නෑ)
    if (refCode) {
      const referrer = await db.collection("users").findOne({ username: refCode });
      if (referrer && referrer.fingerprint !== fingerprint) {
        await db.collection("users").updateOne(
          { username: refCode }, 
          { $inc: { requestsRemaining: 20 } } 
        );
      }
    }

    await db.collection("users").insertOne({
      username, 
      email, 
      password: hashedPassword, 
      encryptedApiKey, // එන්ක්‍රිප්ට් කරපු එක
      apiKeyHash,      // හොයාගන්න තියෙන එක
      requestsRemaining: 150, 
      totalRequests: 0, 
      referredBy: refCode || null, 
      fingerprint,     // අලුත් ඩිවයිස් එක
      createdAt: new Date()
    });

    res.status(201).json({ message: "Success", apiKey: rawApiKey }); // User ට පෙන්නන්නේ raw එක විතරයි
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
