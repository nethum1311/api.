import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ username });
    
    if (!user) return res.status(400).json({ error: "User not found" });
    if (!await bcrypt.compare(password, user.password)) return res.status(400).json({ error: "Invalid password" });

    // දැන් ඉන්නේ එකම සර්වර් එකේ නිසා sameSite: 'lax' එක ඇති
    const cookie = serialize('shaggy_token', user.apiKeyHash, {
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
