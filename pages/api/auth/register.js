import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config';
import { sendVerificationEmail } from '../../../lib/email';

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
    
    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const existingEmail = await db.collection("users").findOne({ email });
    if (existingEmail) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const apiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    
    // 6 අංකයේ OTP එකක් හදනවා
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // මිනිත්තු 10ක් වලංගුයි

    await db.collection("users").insertOne({
      username, 
      email, 
      password: hashedPassword, 
      apiKey, 
      requestsRemaining: 150, 
      totalRequests: 0,
      referredBy: refCode || null,
      isVerified: false, // තහවුරු කරලා නෑ
      verificationCode,
      codeExpiresAt,
      createdAt: new Date()
    });

    // OTP එක ඊමේල් කරනවා
    await sendVerificationEmail(email, verificationCode);

    res.status(201).json({ message: "OTP Sent", requiresVerification: true, email });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
