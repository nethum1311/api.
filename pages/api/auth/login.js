import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';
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
  const { username, password, turnstileToken } = req.body;

  if (!turnstileToken) return res.status(400).json({ error: "Security verification missing." });
  const isHuman = await verifyTurnstile(turnstileToken);
  if (!isHuman) return res.status(400).json({ error: "Security verification failed." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ username });
    
    if (!user) return res.status(400).json({ error: "User not found" });

    // මේක තමයි අලුතෙන් එකතු කළේ (වෙරිෆයි නැත්නම් ලොග් වෙන්න බෑ)
    if (user.isVerified === false) {
      return res.status(403).json({ error: "Email not verified. Please verify your email first." });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: "Invalid password" });

    const cookie = serialize('shaggy_token', user.apiKey, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Login successful" });
    
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
