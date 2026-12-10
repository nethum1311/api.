import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';
import axios from 'axios';
import { TURNSTILE_SECRET_KEY } from '../../../config';
import { recordLogin } from '../../../lib/track';

async function verifyTurnstile(token) {
  try {
    const res = await axios.post('https://challenges.cloudflare.com/turnstile/v0/siteverify', new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    return res.data.success;
  } catch (error) { return false; }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password, turnstileToken } = req.body;

  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ username });
    
    if (!user) return res.status(400).json({ error: "User not found" });
    if (user.banned) return res.status(403).json({ error: "This account has been banned." });
    if (!user.password) return res.status(400).json({ error: "This account uses Google sign-in. Tap \"Continue with Google\"." });
    if (!await bcrypt.compare(password, user.password)) return res.status(400).json({ error: "Invalid password" });

    const cookie = serialize('shaggy_token', user.apiKeyHash, {
      path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
    });

    await recordLogin(db, user, req, 'password');
    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Login successful" });
  } catch (error) { res.status(500).json({ error: "Server error" }); }
}
