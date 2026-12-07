import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config';

async function verifyTurnstile(token) {
  try {
    const res = await axios.post(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      new URLSearchParams({
        secret: TURNSTILE_SECRET_KEY,
        response: token,
      }).toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    return res.data.success;
  } catch (error) {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, email, password, refCode, turnstileToken } = req.body;

  // 1. Cloudflare Token එක චෙක් කිරීම
  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed. Please try again." });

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
      totalRequests: 0, 
      referredBy: refCode || null, 
      createdAt: new Date()
    });
    res.status(201).json({ message: "Success", apiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
