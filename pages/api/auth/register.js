import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config';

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

    // --- FAKE ACCOUNT BLOCK (IP LIMIT) ---
    // එකම IP එකෙන් දවස් 1කට (පැය 24) එක ඇකවුන්ට් එකකට වඩා හදන්න බෑ
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || "unknown";
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const recentSignup = await db.collection("users").findOne({ 
      signupIp: ip, 
      createdAt: { $gte: oneDayAgo } 
    });

    if (recentSignup) {
      return res.status(429).json({ error: "Too many accounts created from this IP. Please try again tomorrow." });
    }
    // ------------------------------------

    const existingUser = await db.collection("users").findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    const existingEmail = await db.collection("users").findOne({ email });
    if (existingEmail) return res.status(400).json({ error: "Email already registered" });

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
      totalRequests: 0, 
      referredBy: refCode || null, 
      signupIp: ip, // IP එක සේව් කරනවා
      createdAt: new Date()
    });

    res.status(201).json({ message: "Registration successful", apiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
